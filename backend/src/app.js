import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import apiRouter from './routes/api.js';

const app = express();


app.use(cors());
app.use(express.json());
app.use(morgan('dev'));


app.use('/api', apiRouter);


app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the LetterDots API. Access endpoints under /api',
    status: 'online'
  });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

export default app;
