const app = require('./app');
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Servidor de Pair Programming corriendo en http://localhost:${PORT}`);
});