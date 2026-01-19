const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const CONFIG = {
  battleName: "CONFRUNTARE LIVE",
  teamA: "🔥 ECHIPA A",
  teamB: "❄️ ECHIPA B",
  roundTime: 120,
  pauseTime: 180,
  tapValue: 0.01
};

let state = {
  phase: "round",
  timeLeft: CONFIG.roundTime,
  scoreA: 0,
  scoreB: 0,
  donors: {},
  topDonor: null
};

setInterval(() => {
  state.timeLeft--;
  if (state.timeLeft <= 0) {
    if (state.phase === "round") {
      state.phase = "pause";
      state.timeLeft = CONFIG.pauseTime;
    } else {
      reset();
    }
  }
}, 1000);

function reset() {
  state.phase = "round";
  state.timeLeft = CONFIG.roundTime;
  state.scoreA = 0;
  state.scoreB = 0;
  state.donors = {};
  state.topDonor = null;
}

app.post("/event", (req, res) => {
  const e = req.body;

  if (e.type === "tap") {
    e.team === "A" ? state.scoreA += CONFIG.tapValue : state.scoreB += CONFIG.tapValue;
  }

  if (e.type === "gift") {
    e.team === "A" ? state.scoreA += e.value : state.scoreB += e.value;

    if (!state.donors[e.user]) {
      state.donors[e.user] = { value: 0, avatar: e.avatar, gifts: [] };
    }

    state.donors[e.user].value += e.value;
    state.donors[e.user].gifts.push(e.gift);

    if (!state.topDonor || state.donors[e.user].value > state.topDonor.value) {
      state.topDonor = {
        name: e.user,
        avatar: e.avatar,
        gifts: state.donors[e.user].gifts
      };
    }
  }

  res.sendStatus(200);
});

app.get("/state", (req, res) => {
  res.json({ config: CONFIG, state });
});

app.listen(3000, () => console.log("Server local pornit"));
