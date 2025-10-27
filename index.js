import express from 'express';
 import cors from 'cors';
 import path from 'path'; // Importa el módulo 'path'
 import productRouter from './routes/product.routes.js';
 import categoryRouter from './routes/category.routes.js';
 import userRouter from './routes/user.routes.js';
 import saleRouter from './routes/sale.routes.js';

 //Crear instancia de app
 const app = express();

 //Puerto
 const port = 3000;

 app.use(express.json());

 // Habilitar CORS para los orígenes especificados
app.use(cors({
     origin: [
         'http://127.0.0.1:5500', 
         'http://127.0.0.1:5501', 
         // AÑADE ESTAS:
         'http://localhost:5500', 
         'http://localhost:5501',
         'http://127.0.0.1:3000',
         'http://localhost:3000'
     ],
     methods: 'GET,HEAD,PUT,PATCH,POST,DELETE'
}));

 // Servir archivos estáticos desde la carpeta 'uploads'
 // La ruta virtual '/uploads' mapea a la carpeta física 'uploads' en la raíz
 app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

 //RUTAS DE PRODUCTOS
 app.use('/product', productRouter);

 app.use('/category', categoryRouter);

 app.use('/user', userRouter);

 app.use('/sale', saleRouter);

app.listen(port, '0.0.0.0', () => { // 💡 '0.0.0.0' hace que escuche en todas las interfaces de red
     console.log(`Servidor levantado en puerto ${port}`);
});


