const request = require('supertest');
const app = require('./app');

describe('SUITE DE PRUEBAS - HISTORIA DE USUARIO (REGLAS EXACTAS)', () => {

    test('Las barras se deben inicializar con un valor de 0', async () => {
        // Consultamos una sesión nueva (id: 2) para verificar el estado inicial
        const res = await request(app).get('/api/progreso/2');
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.avance_barra_azul).toBe(0);
        expect(res.body.avance_barra_verde).toBe(0);
    });

    test('Se debe de reflejar en la interfaz el incremento de la barra azul cada que el copiloto intente comunicarse', async () => {
        const res = await request(app)
            .post('/api/progreso/ajuste')
            .send({ sesion_id: 1, usuario_id: 2 }); // Usuario intenta comunicarse
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.avance_barra_azul).toBe(1); // Incremento reflejado
    });

    test('Se debe de reflejar en la interfaz el incremento de la barra verde cada que los usuarios emitan la señal “solucionado ”', async () => {
        const res = await request(app)
            .post('/api/progreso/solucion')
            .send({ sesion_id: 1, usuario_id: 1 }); // Usuarios emiten la señal
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.avance_barra_verde).toBe(1); // Incremento reflejado
    });

    test('No debe de haber limite máximo de correcciones', async () => {
        let res;
        // Simulamos un escenario de más de 50 correcciones consecutivas
        for(let i = 0; i < 55; i++) {
            res = await request(app)
                .post('/api/progreso/ajuste')
                .send({ sesion_id: 1, usuario_id: 2 });
        }
        // Validamos que el contador fluya superando cualquier límite convencional (como 50 o 100%)
        expect(res.body.avance_barra_azul).toBe(55);
    });

    test('Debe de controlar que los usuarios tengan el rol de piloto o copiloto', async () => {
        // Intentamos crear una sesión inválida donde se repite el mismo rol/usuario
        const res = await request(app)
            .post('/api/sesiones/crear')
            .send({ piloto_id: 99, copiloto_id: 99 });
        
        // El sistema debe controlar el rol y rechazar la solicitud con un error 400
        expect(res.statusCode).toEqual(400);
        expect(res.body.error).toContain("Restricción de Roles");
    });

    test('Las pantallas de los usuarios deben de estar sincronizadas en tiempo real', async () => {
        const res = await request(app)
            .post('/api/progreso/ajuste')
            .send({ sesion_id: 1, usuario_id: 2 });

        // Verificamos el indicador que simula la propagación por WebSockets/Tiempo Real
        expect(res.body.emitido_tiempo_real).toBe(true);
    });

    test('Si en caso el copiloto pierde la conexión se debe de poder volver a conectar a esta misma', async () => {
        // Simulamos que el usuario vuelve a conectarse y pide el estado de la sesión activa '1'
        const res = await request(app).get('/api/progreso/1');
        
        expect(res.statusCode).toEqual(200);
        // Comprobamos que la sesión existe y retiene los datos clave de las barras para el reenganche
        expect(res.body).toHaveProperty('avance_barra_azul');
        expect(res.body).toHaveProperty('avance_barra_verde');
        expect(res.body.sesion_id).toBe(1);
    });
});