const express = require('express');
const app = express();
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

app.use(cors());
app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

const users = [];
const exercises = [];

app.post('/api/users', (req, res) => {
  const username = req.body.username;
  if (!username) {
    return res.status(400).json({ error: 'Username is required' });
  }
  const newUser = {
    username,
    _id: crypto.randomBytes(12).toString('hex')
  };
  users.push(newUser);
  res.json(newUser);
});

app.get('/api/users', (req, res) => {
  res.json(users);
});

app.post('/api/users/:_id/exercises', (req, res) => {
  const userId = req.params._id;
  const user = users.find((u) => u._id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const description = req.body.description;
  const duration = Number(req.body.duration);
  const dateObj = req.body.date ? new Date(req.body.date) : new Date();

  if (isNaN(dateObj.getTime())) {
    return res.status(400).json({ error: 'Invalid date' });
  }

  const newExercise = {
    userId,
    description,
    duration,
    date: dateObj
  };

  exercises.push(newExercise);

  res.json({
    _id: user._id,
    username: user.username,
    date: dateObj.toDateString(),
    duration,
    description
  });
});

app.get('/api/users/:_id/logs', (req, res) => {
  const userId = req.params._id;
  const user = users.find((u) => u._id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  let userLogs = exercises.filter((ex) => ex.userId === userId);

  const { from, to, limit } = req.query;

  if (from) {
    const fromDate = new Date(from);
    if (!isNaN(fromDate.getTime())) {
      userLogs = userLogs.filter((ex) => ex.date >= fromDate);
    }
  }

  if (to) {
    const toDate = new Date(to);
    if (!isNaN(toDate.getTime())) {
      userLogs = userLogs.filter((ex) => ex.date <= toDate);
    }
  }

  if (limit) {
    const limitNum = parseInt(limit);
    if (!isNaN(limitNum)) {
      userLogs = userLogs.slice(0, limitNum);
    }
  }

  const formattedLogs = userLogs.map((ex) => ({
    description: ex.description,
    duration: ex.duration,
    date: ex.date.toDateString()
  }));

  res.json({
    username: user.username,
    count: formattedLogs.length,
    _id: user._id,
    log: formattedLogs
  });
});

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});