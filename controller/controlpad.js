/* Copyright 2022-2024 RecBox, Inc.
 *
 * This file is part of the GamepadMiddleman repository.
 *
 * GamepadMiddleman is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by the 
 * Free Software Foundation, either version 3 of the License, or (at your option)
 * any later version.
 * 
 * GamepadMiddleman is distributed in the hope that it will be useful, but
 * WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
 * or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
 * more details.
 * 
 * You should have received a copy of the GNU General Public License along with
 * GamepadMiddleman. If not, see <https://www.gnu.org/licenses/>.
 */


// style="touch-action: none;"></canvas>  
const url_arg_str = window.location.search;
const url_params = new URLSearchParams(url_arg_str);
const subid = url_params.get('subid');
const box_ip = window.location.href.split('/')[2].split(':')[0];
console.log(subid);
const ws = new WebSocket("ws://" + box_ip + ":50079");

ws.onclose = () => {
    console.log("closing");
}

// wait for websocket to connect
ws.onopen = (_event) => {
    console.log("opened websocket");
    let byte_array = new Uint8Array(1);
    byte_array[0] = subid;
    ws.send(byte_array);
    ws.onmessage = async (event) => {
        if (event.data instanceof Blob) {
            const blobData = new Uint8Array(await event.data.arrayBuffer()); // Read the Blob as a Uint8Array
            // Check the first byte to trigger a reload if it's equal to 0x01
            if (blobData.length > 0 && blobData[0] === 0x01) {
                console.log("Hold your hats! It's reload time!");
                location.reload();
            }
            else {
                // Handle other binary data
                console.log("Received binary data:", blobData);
                // Handle it according to your use case.
            }
        }
        else {

            var controlpad_msg_event = new CustomEvent("controlpad-message", {
                detail: event.data,
            });
            document.dispatchEvent(controlpad_msg_event);
        }
    };
};


export function send_datum(msg) {
    console.log('sending ' + msg);
    ws.send(msg);
}
