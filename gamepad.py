# Copyright 2022-2024 RecBox, Inc.
#
# This file is part of the GamepadMiddleman repository.
#
# GamepadMiddleman is free software: you can redistribute it and/or modify
# it under the terms of the GNU General Public License as published by the 
# Free Software Foundation, either version 3 of the License, or (at your option)
# any later version.
# 
# GamepadMiddleman is distributed in the hope that it will be useful, but
# WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY
# or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for
# more details.
# 
# You should have received a copy of the GNU General Public License along with
# GamepadMiddleman. If not, see <https://www.gnu.org/licenses/>.

from collections import defaultdict
import pynput
import uinput
import time

events = (
    uinput.BTN_A,
    uinput.BTN_B,
    uinput.BTN_X,
    uinput.BTN_Y,
    uinput.BTN_TL,
    uinput.BTN_TR,
    uinput.BTN_SELECT,
    uinput.BTN_START,
    uinput.BTN_MODE,
    uinput.BTN_THUMBL,
    uinput.BTN_THUMBR,
    uinput.ABS_X + (0, 255, 0, 0),
    uinput.ABS_Y + (0, 255, 0, 0),
)

def newGamepad():
    device = uinput.Device(
        events,
        vendor=0x045e,
        product=0x028e,
        version=0x110,
        name="Microsoft X-Box 360 pad",
    )
    # Center joystick
    # syn=False to emit an "atomic" (128, 128) event.
    device.emit(uinput.ABS_X, 128, syn=False)
    device.emit(uinput.ABS_Y, 128)
    return device

    

################################################################################
from cffi import FFI

ffi = FFI()

# Define the external functions
ffi.cdef("""
typedef struct c_string_vec {
  char **ptr;
  uint64_t len;
  uint64_t cap;
} c_string_vec;

typedef uint64_t Err;
static const Err SUCCESS = 0;
static const Err FAILURE = 1;

extern void free_strvec(c_string_vec vec);
extern Err clients_changed(bool * did_change);
extern Err get_client_handles(c_string_vec * client_handles);
extern Err send_message(char * client, char * msg);
extern Err get_messages(char * client, c_string_vec * messages);
""")

# Load the shared library
controlpads = ffi.dlopen("./libc_controlpads.so")

# Call the function
result = controlpads.send_message(b'0x1-0\0', b'hello from python\0')


################################################################################
import time

def free_c_string_vec(c_string_vec):
    controlpads.free_strvec(c_string_vec[0])    

def c_string_vec_to_list(c_string_vec):
    data = []
    for i in range(c_string_vec.len):
        # Access the string, convert it to Python string
        data.append(ffi.string(c_string_vec.ptr[i]).decode('utf-8'))
    # Don't forget to free the Rust-allocated structure and its contents
    free_c_string_vec(c_string_vec)    
    return data


def get_client_handles():
    c_string_vec = ffi.new("c_string_vec *")    
    if controlpads.get_client_handles(c_string_vec) != controlpads.SUCCESS:
        # Handle error
        print('got an error from contolpads get_client_handles')
        return None
    #
    return c_string_vec_to_list(c_string_vec)

# returns a list of (client, message)
def get_messages():
    messages = []
    for handle in get_client_handles():
        c_string_vec = ffi.new("c_string_vec *")
        if controlpads.get_messages(handle.encode(), c_string_vec) != controlpads.SUCCESS:
            print('got an error from contolpads get_messages')
        for msg in c_string_vec_to_list(c_string_vec):
            messages.append((handle, msg))
    return messages


BUTTON_MAP = {
    'A': uinput.BTN_A,
    'B': uinput.BTN_B,
    'X': uinput.BTN_X,
    'Y': uinput.BTN_Y,
    'START': uinput.BTN_START,
}

CONTROLPADS = {}

def handle_input(device, msg):
    parts = msg.split(':');
    if parts[0] == 'stick':
        xy = parts[1].split(',')
        x = int(int(xy[0])/2 + 128)
        y = int(int(xy[1])/2 + 128)
        device.emit(uinput.ABS_X, x, syn=False)
        device.emit(uinput.ABS_Y, y)
    else:
        presto = -1
        if parts[0] == 'pressed':
            presto = 1
        elif parts[0] == 'released':
            presto = 0
        else:
            return
        btn = BUTTON_MAP[parts[1]]
        device.emit(btn, presto);


def main():
    msg = ""
    while msg != "exit":
        for (client, msg) in get_messages():
            if not client in CONTROLPADS:
                CONTROLPADS[client] = newGamepad()
            handle_input(CONTROLPADS[client], msg);
            time.sleep(0.01)



main()
