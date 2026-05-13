#!/usr/bin/env node
/**
 * 改車零件Google搜尋爬蟲
 * 自動從 Google / Instagram / eBay / Shopee / 論壇 搜尋改車零件
 * 定時執行 + 結果儲存 + 網頁查看
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const { URLSearchParams } = require('url');

// 載入配置檔案
const CONFIG = JSON.parse(fs.readFileSync('config.json', 'utf8'));

// 結果存放目錄
const RESULTS_DIR = './results';
const HISTORY_FILE = path.join(RESULTS_DIR, 'history.json');

// 確保結果目錄存在
if (!fs.existsSync(RESULTS_DIR)) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
}

class GoogleSearchScraper {
  constructor() {
    this.results = [];
    this.timestamp = new Date().toISOString();
    this.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  }

  // 執行Google搜尋
  async searchGoogle(query) {
    return new Promise((resolve) => {
      const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=20`;
      
      https.get(searchUrl, {
        headers: {
          'User-Agent': this.userAgent,
          'Accept-Language': 'zh-TW,zh;q=0.9',
        },
      }, (res) => {
        let data = '';
        
        res.on('data', (chunk) => { data += chunk; });
        
        res.on('end', () => {
          try {
            const results = this.parseGoogleResults(data, query);
            resolve(results);
          } catch (error) {
            console.error(`Google搜尋解析失敗 (${query}):`, error.message);
            resolve([]);
          }
        });
      }).on('error', (error) => {
        console.error('搜尋請求失敗:', error.message);
        resolve([]);
      });

      // 5秒超時
      setTimeout(() => resolve([]), CONFIG.scraper_config.timeout_seconds * 1000);
    });
  }

  // 解析Google搜尋結果
  parseGoogleResults(html, query) {
    const results = [];
    
    // 簡單的正則表達式提取結果（因為Google的HTML結構複雜且經常變化）
    const linkPattern = /<a href="\/url\?q=([^&]+)&/g;
    const titlePattern = /<h3[^>]*>([^<]+)<\/h3>/g;
    const snippetPattern = /<span[^>]*>([^<]*?)<\/span>/g;

    // 提取連結
    let linkMatch;
    while ((linkMatch = linkPattern.exec(html)) !== null) {
      try {
        const url = decodeURIComponent(linkMatch[1]);
        // 過濾掉Google自身的結果
        if (!url.includes('google.com') && url.startsWith('http')) {
          results.push({
            url: url,
            title: '標題待提取',
            snippet: '摘要待提取',
            source: this.identifySource(url),
            keyword: query,
            found_time: new Date().toISOString(),
          });
        }
      } catch (e) {
        // 跳過無效的URL
      }
    }

    return results.slice(0, CONFIG.scraper_config.max_results_per_search);
  }

  // 識別結果來源
  identifySource(url) {
    if (url.includes('instagram.com')) return 'Instagram';
    if (url.includes('ebay.com')) return 'eBay';
    if (url.includes('shopee.')) return 'Shopee';
    if (url.includes('pchome.com.tw')) return 'PChome';
    if (url.includes('yahoo.com.tw')) return 'Yahoo拍賣';
    if (url.includes('gMotorbike') || url.includes('carmodel') || url.includes('motorcyclelover')) return '論壇';
    return '其他';
  }

  // 提取價格
  extractPrice(text) {
    const pricePatterns = [
      /\$[\d,]+\.?\d*/gi,                    // $999 或 $9,999.99
      /NT\$[\d,]+\.?\d*/gi,                  // NT$5000
      /￥[\d,]+\.?\d*/gi,                    // ￥999
      /USD\s*[\d,]+\.?\d*/gi,               // USD 999
      /NT\s*\$?[\d,]+\.?\d*/gi,             // NT $999
    ];

    for (const pattern of pricePatterns) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }
    return null;
  }

  // 篩選結果（根據價格範圍）
  filterByPrice(results, priceRange) {
    return results.filter(result => {
      const price = this.extractPrice(result.snippet || result.title || '');
      if (!price) return true; // 沒有價格的也保留
      
      // 簡單的價格比較（實際應用中需要更複雜的邏輯）
      const priceNum = parseInt(price.replace(/[^\d]/g, ''));
      return priceNum >= priceRange.min && priceNum <= priceRange.max;
    });
  }

  // 去重
  deduplicateResults(results) {
    const seen = new Set();
    return results.filter(result => {
      if (seen.has(result.url)) return false;
      seen.add(result.url);
      return true;
    });
  }

  // 執行完整爬蟲流程
  async runScraping() {
    console.log('🔍 開始搜尋改車零件...');
    console.log(`⏰ 執行時間: ${this.timestamp}`);
    console.log('─'.repeat(60));

    // 遍歷每個搜尋項目
    for (const item of CONFIG.search_items) {
      if (!item.enabled) {
        console.log(`⏭️  跳過: ${item.name} (已停用)`);
        continue;
      }

      console.log(`\n🔎 搜尋: ${item.name}`);
      console.log(`   關鍵詞: ${item.keywords.join(', ')}`);

      // 為每個關鍵詞進行搜尋
      for (const keyword of item.keywords) {
        for (const source of item.sources) {
          if (!CONFIG.search_sources[source]?.enabled) continue;

          let searchQuery = keyword;
          
          // 構建特定來源的搜尋字串
          if (source === 'instagram') {
            searchQuery = `site:instagram.com ${keyword}`;
          } else if (source === 'ebay') {
            searchQuery = `site:ebay.com ${keyword}`;
          } else if (source === 'shopee') {
            searchQuery = `site:shopee.co.id ${keyword} OR site:shopee.com.my ${keyword}`;
          }

          console.log(`   → ${source}: ${searchQuery}`);

          const results = await this.searchGoogle(searchQuery);
          const filtered = this.filterByPrice(results, item.price_range);
          
          // 新增來源和商品資訊
          filtered.forEach(r => {
            r.item_name = item.name;
            r.price_range = item.price_range;
          });

          this.results.push(...filtered);
          
          // 禮貌延遲（避免被Google擋）
          await this.sleep(2000);
        }
      }
    }

    // 去重
    this.results = this.deduplicateResults(this.results);

    console.log('\n─'.repeat(60));
    console.log(`✅ 搜尋完成! 發現 ${this.results.length} 個結果`);

    return this.results;
  }

  // 儲存結果
  async saveResults() {
    const dateFolder = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const folderPath = path.join(RESULTS_DIR, dateFolder);

    // 建立日期資料夾
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }

    // 儲存本次結果
    const resultsFile = path.join(folderPath, `results_${Math.floor(Date.now() / 1000)}.json`);
    fs.writeFileSync(resultsFile, JSON.stringify({
      timestamp: this.timestamp,
      total_found: this.results.length,
      results: this.results,
    }, null, 2));

    console.log(`💾 結果已儲存: ${resultsFile}`);

    // 更新歷史檔案
    let history = [];
    if (fs.existsSync(HISTORY_FILE)) {
      history = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    }

    history.push({
      timestamp: this.timestamp,
      total_found: this.results.length,
      results_file: resultsFile,
    });

    // 只保留最近30天的歷史
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    history = history.filter(h => new Date(h.timestamp) > thirtyDaysAgo);

    fs.writeFileSync(HISTORY_FILE, JSON.stringify(history, null, 2));

    return resultsFile;
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// 主程式
async function main() {
  try {
    const scraper = new GoogleSearchScraper();
    await scraper.runScraping();
    await scraper.saveResults();
    process.exit(0);
  } catch (error) {
    console.error('❌ 爬蟲執行失敗:', error);
    process.exit(1);
  }
}

main();
