const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

let tokens = [];
let currentIndex = 0;

// Get all tokens
app.get("/tokens", (req, res) => {
  res.json(tokens);
});

// Add new token
app.post("/tokens", (req, res) => {
  const token = {
    tokenNo: `A-${tokens.length + 1}`,
    name: req.body.name,
    status: tokens.length === 0 ? "Serving" : "Waiting"
  };

  tokens.push(token);

  res.json(token);
});

// Edit token
app.put("/tokens/:index", (req, res) => {
  const index = Number(req.params.index);

  if (tokens[index]) {
    tokens[index].name = req.body.name;

    res.json({
      message: "Token Updated"
    });
  } else {
    res.status(404).json({
      message: "Token Not Found"
    });
  }
});

// Delete token
app.delete("/tokens/:index", (req, res) => {
  const index = Number(req.params.index);

  tokens.splice(index, 1);

  if (currentIndex >= tokens.length) {
    currentIndex = Math.max(0, tokens.length - 1);
  }

  res.json({
    message: "Token Deleted"
  });
});

// Dashboard data
app.get("/dashboard", (req, res) => {

  const waiting = tokens.filter(
    token => token.status === "Waiting"
  ).length;

  const serving = tokens.filter(
    token => token.status === "Serving"
  ).length;

  const served = tokens.filter(
    token => token.status === "Served"
  ).length;

  res.json({
    totalTokens: tokens.length,
    currentToken: tokens[currentIndex]?.tokenNo || "None",
    waitingUsers: waiting,
    servingUsers: serving,
    servedUsers: served
  });

});

// Call next token
app.post("/next-token", (req, res) => {

  if (tokens.length > 0) {

    tokens[currentIndex].status = "Served";

    if (currentIndex < tokens.length - 1) {
      currentIndex++;
      tokens[currentIndex].status = "Serving";
    }
  }

  res.json({
    currentToken: tokens[currentIndex]?.tokenNo || "None"
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});