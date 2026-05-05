import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import path from 'path';
import routes from './routes';

const app = express();
const PORT = process.env.PORT || 4000;
const clientBuildPath = path.join(__dirname, '../frontend/dist');

app.use(cors());
app.use(bodyParser.json());
app.use('/api', routes);
app.use(express.static(clientBuildPath));

app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    return res.sendFile(path.join(clientBuildPath, 'index.html'));
  }
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
