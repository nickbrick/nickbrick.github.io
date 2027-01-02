export function init(dotNetRef) {
    window.dotNetRef = dotNetRef;
    let img = document.querySelector('#map');
    let cursor = document.querySelector('#cursor');
    let port = document.querySelector('#port');
    let sl, st = 0;
    let pan = { x: 0, y: 0 };
    let dragging = false;
    let dragStart = { x: 0, y: 0 };
    let panStart = { x: 0, y: 0 };

    let c = document.querySelector('#port');
    let ctx = c.getContext('2d');
    let c2 = document.querySelector('#overlay');
    let ctx2 = c2.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx2.imageSmoothingEnabled = false;
    let imgScale = 1.0;

    img.onload = function () {
        updateCanvas();
    }
    port.onmousedown = function (e) {
        if (e.button == 0) {
            dragStart = { x: e.screenX, y: e.screenY };
            panStart = { x: pan.x, y: pan.y };
            dragging = true;
        }
    }
    document.onmouseup = function (e) {
        if (e.button == 0) {
            dragging = false;
        }
    }
    document.onmousemove = function (e) {
        if (dragging) {
            pan = {
                x: panStart.x + e.screenX - dragStart.x,
                y: panStart.y + e.screenY - dragStart.y
            };
            updateCanvas();
        }
    }
    function mouseToCell(e) {
        return {
            x: Math.trunc((-pan.x + e.offsetX) / imgScale),
            y: Math.trunc((-pan.y + e.offsetY) / imgScale)
        };
    }
    port.onmousemove = function (e) {
        let cell = mouseToCell(e);
        requestHilbertIndexAsync(cell.x, cell.y, img.naturalWidth);
        updateOverlay(cell);
        let ssl = port.scrollLeft / imgScale;
    };
    port.onmousewheel = function (e) {
        e.preventDefault();
        let fScale = e.wheelDeltaY > 0 ? 1.111 : 0.9;
        imgScale *= fScale;
        let pan_ = { x: pan.x, y: pan.y };
        pan_.x -= e.offsetX;
        pan_.y -= e.offsetY;
        pan_.x *= fScale;
        pan_.y *= fScale;
        pan_.x += e.offsetX;
        pan_.y += e.offsetY;
        pan = { x: pan_.x, y: pan_.y };
        updateCanvas();
        updateOverlay(mouseToCell(e));
    }

    function updateCanvas() {
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, pan.x, pan.y, img.naturalWidth * imgScale, img.naturalHeight * imgScale);
    }

    function updateOverlay(cell) {
        ctx2.clearRect(0, 0, c.width, c.height);
        ctx2.fillStyle = "red";
        ctx2.fillRect(pan.x + cell.x * imgScale, pan.y + cell.y * imgScale, imgScale, imgScale);
    }

    img.src = "0x0-0xfffffff.png";
    let params = new URLSearchParams(window.location.search);
    const value = params.get('map');
    if (value) img.src = value;
}

export function requestHilbertIndexAsync(x, y, size) {
    window.dotNetRef.invokeMethodAsync('GetHilbertIndex', x, y, size);
    // .then(data => {
    //     console.log(data);
    // });
}