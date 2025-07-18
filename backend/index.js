require('dotenv').config();
const express = require('express');
const app = express();
const { sequelize } = require('./models');
const allRoutes = require('./routes');
const cors = require('cors') 

app.use(cors())
app.use(express.json());
const PORT=process.env.PORT || 3000

app.use('/api', allRoutes);

sequelize.sync().then(() => {
  app.listen(3006, () => {
    console.log(`Server running at ${PORT}`);
  });
});
