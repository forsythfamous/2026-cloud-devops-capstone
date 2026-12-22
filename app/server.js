const { app } = require('./app');

const port = process.env.PORT || 3000;

app.listen(port, '0.0.0.0', () => {
  console.log(`Cloud cost estimator listening on port ${port}`);
});
