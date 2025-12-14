// server.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
const path = require('path');

const app = express();
app.use(bodyParser.json());
app.use(express.static(__dirname)); // untuk melayani index.html

// Ambil dari file .env
const {
  GITHUB_TOKEN,
  GITHUB_OWNER,
  GITHUB_REPO,
  GITHUB_FILENAME
} = process.env;

if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO || !GITHUB_FILENAME) {
  console.error("❌ Pastikan semua variabel .env sudah diisi: GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_FILENAME");
  process.exit(1);
}

app.post('/upload', async (req, res) => {
  const { content } = req.body;

  if (!content) return res.status(400).send('Isi file tidak boleh kosong!');

  try {
    const encoded = Buffer.from(content, 'utf8').toString('base64');
    let sha;

    // Cek apakah file sudah ada
    try {
      const existing = await axios.get(`https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILENAME}`, {
        headers: { Authorization: `token ${GITHUB_TOKEN}` }
      });
      sha = existing.data.sha;
    } catch {
      // file belum ada → lanjut buat baru
    }

    const result = await axios.put(
      `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${GITHUB_FILENAME}`,
      {
        message: `Update ${GITHUB_FILENAME} via Web Form`,
        content: encoded,
        sha
      },
      {
        headers: { Authorization: `token ${GITHUB_TOKEN}` }
      }
    );

    res.send(`✅ File "${GITHUB_FILENAME}" berhasil diupload!\nCommit: ${result.data.commit.sha}`);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).send(`❌ Gagal upload: ${err.response?.data?.message || err.message}`);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server jalan di http://localhost:${PORT}`));