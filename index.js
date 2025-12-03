// index.js
const express = require('express');
const line = require('@line/bot-sdk');

// 從環境變數讀 LINE 設定（在 Render 後台設定）
const config = {
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.CHANNEL_SECRET,
};

const client = new line.Client(config);
const app = express();

// LINE Webhook 入口
app.post('/webhook', line.middleware(config), async (req, res) => {
  // 必須快速回 200 給 LINE
  res.status(200).end();

  const events = req.body.events;
  if (!events || !events.length) return;

  // 逐筆處理事件
  await Promise.all(
    events.map(async (event) => {
      // 只處理 message 類型
      if (event.type !== 'message') return;

      const replyToken = event.replyToken;

      // 依照訊息型態分流（之後你可以針對 image 做牌路處理）
      if (event.message.type === 'text') {
        // 收到文字 → 回一行
        const text = event.message.text || '';
        const replyText = `收到文字：「${text}」，之後會在這裡做百家樂預測。`;
        return client.replyMessage(replyToken, {
          type: 'text',
          text: replyText,
        });
      } else if (event.message.type === 'image') {
        // 收到圖片 → 先回固定文字（之後在這裡做下載圖片＋解析牌路）
        const replyText = '收到牌路截圖，未來會在這裡解析大路 / 下三路並預測下一把莊或閒。';
        return client.replyMessage(replyToken, {
          type: 'text',
          text: replyText,
        });
      } else {
        // 其他型別，先忽略或回預設訊息
        return client.replyMessage(replyToken, {
          type: 'text',
          text: '目前只支援文字與圖片訊息。',
        });
      }
    })
  );
});

// Render 會指定 PORT 環境變數
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`LINE bot server is running on port ${port}`);
});
