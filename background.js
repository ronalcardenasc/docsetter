chrome.action.onClicked.addListener((tab) => {
    chrome.scripting.executeScript({
        target: { tabId: tab.id },
        function: extraerYEnviarDatos
    });
});

function extraerYEnviarDatos() {
    function mostrarToast(mensaje, success) {
        const toast = document.createElement('div');
        toast.innerText = mensaje;
        toast.style.position = 'fixed';
        toast.style.top = '70px';
        toast.style.right = '20px';
        toast.style.background = success ? '#4CAF50' : '#f44336';
        toast.style.color = 'white';
        toast.style.padding = '12px 20px';
        toast.style.borderRadius = '8px';
        toast.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.2)';
        toast.style.zIndex = 999999;
        toast.style.fontSize = '14px';
        toast.style.fontFamily = 'Arial, sans-serif';
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease-in-out';

        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = '1';
        });

        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    const filas = document.querySelectorAll('table.el-table__body tbody tr');
    const datos = [];
    filas.forEach(fila => {
        const columnas = fila.querySelectorAll('td');
        const nombre = columnas[1]?.innerText.trim().replace(/\n/g, '') || null;
        const expiracion = columnas[3]?.innerText.trim() || null;

        if (nombre && expiracion && expiracion !== '-') {
            datos.push({ documento: nombre, expiracion });
        }
        if (nombre && expiracion && expiracion === '-') {
            datos.push({ documento: nombre, expiracion: null });
        }
    });
    let nombreStaff = document.title.split('|')[1]?.trim() || 'Desconocido';
    // console.log(JSON.stringify({
    //     staff: nombreStaff,
    //     documentos: datos
    // }));
    const username = 'root';
    const password = '1nclus1v3N3st.25';
    const credentials = btoa(`${username}:${password}`);
    fetch('https://inclusivenest.com/events/process_staff_documents/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${credentials}`
        },
        body: JSON.stringify({
            staff: nombreStaff,
            documentos: datos
        })
    })
        .then(res => {
            if (!res.ok) {
                throw new Error(`Error ${res.status}: ${res.statusText}`);
            }
            return res.text();
        })
        .then(respuesta => mostrarToast('Enviado correctamente: ' + nombreStaff, true))
        .catch(error => mostrarToast('Error al enviar datos: ' + error.message, false));
}
