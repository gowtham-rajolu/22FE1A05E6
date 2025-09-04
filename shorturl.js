const express = require("express");
const app = express();
const mongoose = require("mongoose");

app.use(express.json());

mongoose
  .connect("mongodb://127.0.0.1:27017/mydb", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const schema = new mongoose.Schema({
  url: { type: String, required: true },
  shortcode: { type: String, required: true, unique: true },
  validity: { type: Date, required: true },
});

const UrlModel = mongoose.model("Url", schema);
app.use(express.json());
function middle(req,res,next){
    
}
app.use()
app.post("/shorturls", async (req, res) => {
  try {
    const { url, shortcode, validity } = req.body;

    if (!url || !shortcode || !validity) {
      return res.status(400).json({ error: "url, shortcode, and validity are required" });
    }

    const expiry = new Date(Date.now() + Number(validity) * 60 * 1000);

    const entry = new UrlModel({ url, shortcode, validity: expiry });
    await entry.save();

    res.status(201).json({
      message: "Short URL created",
      shortLink: `http://localhost:3000/${shortcode}`,
      expiry: expiry.toISOString(),
    });
  } catch (err) {
    if (err.code === 11000) {
      res.status(409).json({ error: "Shortcode already exists" });
    } else {
      res.status(500).json({ error: err.message });
    }
  }
});

app.get("/shorturls/:code", async (req, res) => {
  try {
    const { code } = req.params;

    const entry = await UrlModel.findOne({ shortcode: code });

    if (!entry) {
      return res.status(404).json({ error: "Shortcode not found" });
    }

    if (entry.validity < new Date()) {
      return res.status(410).json({ error: "Link expired" });
    }

    res.json({ url: entry.url,logId:"3aa86397-db1f-4e87-b16f-e999cf34801a" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
