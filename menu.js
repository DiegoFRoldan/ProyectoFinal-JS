// Variables y constantes
const usuariosRegistrados = cargarUsuarios(); // Cargar usuarios desde localStorage o usar predefinidos

let usuarioActual = null;
let sesionActiva = false;
let intentosFallidos = 0;
const MAX_INTENTOS = 3;

// Función para mostrar recibo
function mostrarRecibo(mensaje) {
    document.getElementById('receipt').textContent = mensaje;
}

// Función para cargar usuarios
function cargarUsuarios() {
    const usuariosGuardados = localStorage.getItem('usuariosRegistrados');
    if (usuariosGuardados) {
        return JSON.parse(usuariosGuardados);
    } else {
        // Usuarios predefinidos si no hay nada en localStorage
        return [
            { usuario: "admin", pin: "1234", saldo: 5000 },
            { usuario: "usuario1", pin: "4321", saldo: 2500 }
        ];
    }
}

// Función para guardar usuarios en localStorage
function guardarUsuarios() {
    localStorage.setItem('usuariosRegistrados', JSON.stringify(usuariosRegistrados));
}

function registrarUsuario() {
    let nuevoUsername = prompt("Ingrese el nombre de usuario para registrar:");
    if (nuevoUsername === null || nuevoUsername.trim() === "") {
        alert("Nombre de usuario no válido.");
        return;
    }
    if (usuariosRegistrados.some(u => u.usuario === nuevoUsername)) {
        alert("El nombre de usuario ya existe. Por favor, elija otro.");
        return;
    }
    let nuevoPin = prompt("Ingrese un PIN de 4 dígitos para el nuevo usuario:");
    if (nuevoPin === null || nuevoPin.length !== 4 || isNaN(nuevoPin)) {
        alert("PIN no válido. Debe ser de 4 dígitos numéricos.");
        return;
    }
    let saldoInicial = prompt("Ingrese el saldo inicial para el nuevo usuario:");
    if (saldoInicial === null) return;
    saldoInicial = parseFloat(saldoInicial);
    if (isNaN(saldoInicial) || saldoInicial < 0) {
        alert("Saldo inicial no válido.");
        return;
    }

        const nuevoUsuario = {
        usuario: nuevoUsername,
        pin: nuevoPin,
        saldo: saldoInicial
    };
    usuariosRegistrados.push(nuevoUsuario);
    guardarUsuarios();
    mostrarRecibo(`Usuario "${nuevoUsername}" registrado exitosamente con saldo inicial de $${saldoInicial}.`);
    alert(`Usuario "${nuevoUsername}" registrado exitosamente.`);
}


// Función de login
function login() {
    if (sesionActiva) {
        alert("Ya hay una sesión activa");
        return;
    }

    let username = prompt("Ingrese su nombre de usuario:");
    if (username === null) return;

    let pin = prompt("Ingrese su PIN de 4 dígitos:");
    if (pin === null) return;

    // Validar credenciales
    const usuario = usuariosRegistrados.find(u => u.usuario === username && u.pin === pin);

    if (usuario) {
        usuarioActual = usuario;
        sesionActiva = true;
        intentosFallidos = 0;
        localStorage.setItem('sesionActiva', 'true'); // Guardar estado de sesión
        localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual)); // Guardar usuario actual
        mostrarRecibo(`Bienvenido, ${usuarioActual.usuario}\nSaldo actual: $${usuarioActual.saldo}`);
        mostrarMenuPrincipal();
    } else {
        intentosFallidos++;
        if (intentosFallidos >= MAX_INTENTOS) {
            alert("Demasiados intentos fallidos. Acceso bloqueado.");
            document.getElementById('Cajero-actions').innerHTML = '<p>Cuenta bloqueada. Contacte al servicio al cliente.</p>';
            localStorage.removeItem('sesionActiva'); // Limpiar sesión si se bloquea
            localStorage.removeItem('usuarioActual');
        } else {
            alert(`Credenciales incorrectas. Intento ${intentosFallidos} de ${MAX_INTENTOS}.`);
            login();
        }
    }
}

// Función para mostrar el menú principal
function mostrarMenuPrincipal() {
    document.getElementById('Cajero-actions').innerHTML = `
        <button onclick="consultarSaldo()">Consultar Saldo</button>
        <button onclick="realizarDeposito()">Realizar Depósito</button>
        <button onclick="realizarRetiro()">Realizar Retiro</button>
        <button onclick="cerrarSesion()">Cerrar Sesión</button>
    `;
}

// Función para consultar saldo
function consultarSaldo() {
    mostrarRecibo(`Saldo actual: $${usuarioActual.saldo}`);
}

// Función para realizar depósito
function realizarDeposito() {
    let monto = prompt("Ingrese el monto a depositar:");
    if (monto === null) return;
    monto = parseFloat(monto);

    if (isNaN(monto) || monto <= 0) {
        alert("Monto no válido");
        return;
    }

    usuarioActual.saldo += monto;
    guardarUsuarios(); // Guardar usuarios actualizados
    localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual)); // Actualizar usuario actual
    mostrarRecibo(`Depósito exitoso\nMonto depositado: $${monto}\nNuevo saldo: $${usuarioActual.saldo}`);
}

// Función para realizar retiro
function realizarRetiro() {
    let monto = prompt("Ingrese el monto a retirar:");
    if (monto === null) return;

    monto = parseFloat(monto);

    if (isNaN(monto) || monto <= 0) {
        alert("Monto no válido");
        return;
    }

    if (monto > usuarioActual.saldo) {
        alert("Fondos insuficientes");
        return;
    }

    usuarioActual.saldo -= monto;
    guardarUsuarios(); // Guardar usuarios actualizados
    localStorage.setItem('usuarioActual', JSON.stringify(usuarioActual)); // Actualizar usuario actual
    mostrarRecibo(`Retiro exitoso\nMonto retirado: $${monto}\nNuevo saldo: $${usuarioActual.saldo}`);
}

// Función para cerrar sesión
function cerrarSesion() {
    if (confirm("¿Está seguro que desea cerrar la sesión?")) {
        mostrarRecibo(`Gracias por utilizar nuestros servicios\nNombre: ${usuarioActual.usuario}\nSaldo final: $${usuarioActual.saldo}`);
        usuarioActual = null;
        sesionActiva = false;
        localStorage.removeItem('sesionActiva'); // Eliminar estado de sesión
        localStorage.removeItem('usuarioActual'); // Eliminar usuario actual
        document.getElementById('Cajero-actions').innerHTML = `<button onclick="login()">Ingresar</button>
        <button onclick="registrarUsuario()">Registrarse</button>`;
    }
}

// Función para inicializar la aplicación al cargar la página
function inicializarCajero() {
    const sesionGuardada = localStorage.getItem('sesionActiva');
    const usuarioGuardado = localStorage.getItem('usuarioActual');

    if (sesionGuardada === 'true' && usuarioGuardado) {
        usuarioActual = JSON.parse(usuarioGuardado);
        sesionActiva = true;
        mostrarRecibo(`Bienvenido de nuevo, ${usuarioActual.usuario}\nSaldo actual: $${usuarioActual.saldo}`);
        mostrarMenuPrincipal();
    } else {
        document.getElementById('Cajero-actions').innerHTML = 
        `<button onclick="login()">Ingresar</button>
        <button onclick="registrarUsuario()">Registrarse</button>`;
    }
}

// Llamar a la función de inicialización cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', inicializarCajero);
