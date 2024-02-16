import { send_datum } from "./controlpad.js";


document.addEventListener("controlpad-message", (event) => {
    var msg = event.detail;
    console.log("recv: " + msg);
    let movePad = document.getElementById("movePad");
    movePad.style.background = msg;
});


// Throttle function to limit the rate of execution
function throttle(func, limit) {
    var lastFunc;
    var lastRan;
    return function() {
        const context = this;
        const args = arguments;
        if (!lastRan) {
            func.apply(context, args);
            lastRan = Date.now();
        } else {
            clearTimeout(lastFunc);
            lastFunc = setTimeout(function() {
                if ((Date.now() - lastRan) >= limit) {
                    func.apply(context, args);
                    lastRan = Date.now();
                }
            }, limit - (Date.now() - lastRan));
        }
    }
}


// Movement
let isTouchActive = false;
let touchStart = {x: 0, y: 0};

var touchPad = document.getElementById('movePad');

touchPad.addEventListener('touchstart', function(e) {
    // Prevent the default highlighting behavior
    e.preventDefault();

    if (isTouchActive) { return; }

    // check for correct touch
    var touch = null;
    for (let aTouch of e.changedTouches) {
        if (aTouch.target.id == "movePad") {
            touch = aTouch;
        }
    }
    if (touch == null) {
        return;
    }

    isTouchActive = true;

    // Get the touch position
    var touchX = touch.clientX;
    var touchY = touch.clientY;

    touchStart.x = touchX;
    touchStart.y = touchY;
}, false);


touchPad.addEventListener('touchend', function(e) {
    isTouchActive = false;
    send_datum("move:0,0");
}, false);

touchPad.addEventListener('touchcancel', function(e) {
    isTouchActive = false;
    send_datum("move:0,0");
}, false);

var throttledDragEvent = throttle(function(e) {
    // check for correct touch
    var touch = null;
    for (let aTouch of e.changedTouches) {
        if (aTouch.target.id == "movePad") {
            touch = aTouch;
        }
    }
    if (touch == null) {
        return;
    }
    // Get the touch position
    var touchX = touch.clientX;
    var touchY = touch.clientY;

    if (isTouchActive) {
        let datum = "move:" + String(touchX - touchStart.x) + "," + String(touchY - touchStart.y);
        send_datum(datum);
        //console.log(datum);
    }
}, 33); // Throttle to 30 times per second (33.33 milliseconds)

// Add the throttled touchmove event listener to the element
touchPad.addEventListener('touchmove', throttledDragEvent, false);



////////////////////////////////////////////////////////////////////////////////
var windowWidth = 0;
var windowHeight = 0;

layoutElements();

function dimsCheck() {
    if (windowWidth != window.innerWidth || windowHeight != window.innerHeight) {
        layoutElements();
    }
}

setInterval(dimsCheck, 100);

function layoutElements() {
    windowWidth = window.innerWidth;
    windowHeight = window.innerHeight;
    var isPortrait = windowHeight > windowWidth;
    layoutMovePad();
    layoutButtons(isPortrait);
}

function layoutMovePad() {
    var movePad = document.getElementById('movePad');
    movePad.style.position = "absolute";
    movePad.style.bottom = "5px";
    movePad.style.left = "5px";
    //movePad.style.transform = "translate(-50%, -50%)";
    movePad.style.width = "250px";
    movePad.style.height = "250px";
    movePad.style.border = "1px solid #bbbbbb";
    movePad.style.borderRadius = "140px";
    //
    var base_img = document.createElement('img');
    base_img.style.position = "absolute";
    base_img.style.top = "50%";
    base_img.style.left = "50%";
    base_img.style.width = "120%";
    base_img.style.height = "120%";
    base_img.style.transform = "translate(-50%, -50%)";
    base_img.style.pointerEvents = "none";
    base_img.src = "./resources/joystick_pad.png";
    //
    while (movePad.firstChild) {
        movePad.removeChild(movePad.firstChild);
        console.log("dsd");
    }
    movePad.appendChild(base_img);
}

var BTN_IMG_A;
var BTN_IMG_B;
var BTN_IMG_X;
var BTN_IMG_Y;

function layoutButtons(isPortrait) {
    var btnArea = document.getElementById('buttonArea');
    btnArea.style.position = "absolute";
    if (isPortrait) {
        btnArea.style.bottom = "52%";
        btnArea.style.right = "5px";
    } else {
        btnArea.style.bottom = "5px";
        btnArea.style.right = "5px";
    }

    // Y
    var btns_img = document.createElement('img');
    // B
    // X
    // A
    
    //btnArea.style.transform = "translate(-50%, -50%)";
    btnArea.style.width = "360px";
    btnArea.style.height = "270px";
    btnArea.style.border = "1px solid #bbbbbb";
    btnArea.style.borderRadius = "40px";
    //
    var btns_img = document.createElement('img');
    btns_img.style.position = "absolute";
    btns_img.style.top = "50%";
    btns_img.style.left = "50%";
    btns_img.style.width = "100%";
    btns_img.style.height = "100%";
    btns_img.style.transform = "translate(-50%, -50%)";
    btns_img.style.pointerEvents = "none";
    //
    var a_img = btns_img.cloneNode(true);
    a_img.src = "./resources/button_pad_A.png";
    var b_img = btns_img.cloneNode(true);
    b_img.src = "./resources/button_pad_B.png";
    var x_img = btns_img.cloneNode(true);
    x_img.src = "./resources/button_pad_X.png";
    var y_img = btns_img.cloneNode(true);
    y_img.src = "./resources/button_pad_Y.png";
    //
    BTN_IMG_A = a_img;
    BTN_IMG_B = a_img;
    BTN_IMG_X = a_img;
    BTN_IMG_Y = a_img;
    btnArea.appendChild(a_img);
    btnArea.appendChild(b_img);
    btnArea.appendChild(x_img);
    btnArea.appendChild(y_img);
    //
    var b_y = newButton("22%", "3%", "42.5%", "46%", 'Y');
    btnArea.appendChild(b_y);
    var b_b = newButton("69%", "3%", "28.5%", "46%", 'B');
    btnArea.appendChild(b_b);
    var b_x = newButton("2.5%", "52%", "44.5%", "44%", 'X');
    btnArea.appendChild(b_x);
    var b_a = newButton("51%", "52%", "47%", "44%", 'A');
    btnArea.appendChild(b_a);
}

function newButton(x, y, width, height, name) {
    var btn = document.createElement('button');
    btn.style.position = "absolute";
    btn.style.top = y;
    btn.style.left = x;
    //btn.style.transform = "translate(-50%, -50%)";
    btn.style.width = width;
    btn.style.height = height;
    btn.style.border = "1px solid #bbbbbb";
    btn.style.borderRadius = "40px";
    var btn_img; var pressed_name;
    if (name == 'A') { btn_img = BTN_IMG_A; pressed_name = "resources/button_pad_A_pressed.png"}
    else if (name == 'B') { btn_img = BTN_IMG_B; pressed_name = "resources/button_pad_B_pressed.png"}
    else if (name == 'X') { btn_img = BTN_IMG_X; pressed_name = "resources/button_pad_X_pressed.png"}
    else if (name == 'Y') { btn_img = BTN_IMG_Y; pressed_name = "resources/button_pad_Y_pressed.png"}
    btn.onTouchStart = () => {
        console.log("abc");
        btn_img.src = pressed_name;
        send_datum(name);
    };
    //var btns_img = document.createElement('img');
    return btn;
}
