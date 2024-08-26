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
    uinput.BTN_THUMBL,
    uinput.BTN_THUMBR,
    uinput.ABS_X + (0, 255, 0, 0),
    uinput.ABS_Y + (0, 255, 0, 0),
)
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

keymap = {
    'right': 'l',
    'left': 'j',
    'up': 'i',
    'down': 'k',
    'jump': '[',
    'action': ']',
    'inventory': '=',
    'confirm': '0',
    '?': '-',
    'requests/cancel': '9',
    'zoomout': '8',
    'back': 'p',
}
keys = list(keymap.values())

def find_key(key):
    #if key == keyboard.Key.esc:
    #    return False  # stop listener
    try:
        k = key.char  # single-char keys
    except:
        k = key.name  # other keys
    if k not in keys:
        return True

    return k

    #print('Key pressed: ' + k)
    #return False  # stop listener; remove this if want more keys 


def on_press(key):
    k = find_key(key)
    if k is True:
        return True

    if k == keymap['jump']:
        device.emit(uinput.BTN_A, 1)
    elif k == keymap['back']:
        device.emit(uinput.BTN_B, 1)
    elif k == keymap['action']:
        device.emit(uinput.BTN_X, 1)
    elif k == keymap['inventory']:
        device.emit(uinput.BTN_Y, 1)
    elif k == keymap['confirm']:
        device.emit(uinput.BTN_TL, 1)
    elif k == keymap['?']:
        device.emit(uinput.BTN_TR, 1)
    elif k == keymap['requests/cancel']:
        device.emit(uinput.BTN_THUMBL, 1)
    elif k == keymap['zoomout']:
        device.emit(uinput.BTN_THUMBR, 1)
    elif k == keymap['up']:
        device.emit(uinput.ABS_Y, 0)                    # Zero Y
    elif k == keymap['down']:
        device.emit(uinput.ABS_Y, 255)                  # Max Y
    elif k == keymap['left']:
        device.emit(uinput.ABS_X, 0)                    # Zero X
    elif k == keymap['right']:
        device.emit(uinput.ABS_X, 255)                  # Max X

    return True


def on_release(key):
    k = find_key(key)
    if k is True:
        return True

    if k == keymap['jump']:
        device.emit(uinput.BTN_A, 0)
    elif k == keymap['back']:
        device.emit(uinput.BTN_B, 0)
    elif k == keymap['action']:
        device.emit(uinput.BTN_X, 0)
    elif k == keymap['inventory']:
        device.emit(uinput.BTN_Y, 0)
    elif k == keymap['confirm']:
        device.emit(uinput.BTN_TL, 0)
    elif k == keymap['?']:
        device.emit(uinput.BTN_TR, 0)
    elif k == keymap['requests/cancel']:
        device.emit(uinput.BTN_THUMBL, 0)
    elif k == keymap['zoomout']:
        device.emit(uinput.BTN_THUMBR, 0)
    elif k == keymap['up']:
        device.emit(uinput.ABS_Y, 128)                # Center Y
    elif k == keymap['down']:
        device.emit(uinput.ABS_Y, 128)                # Center Y
    elif k == keymap['left']:
        device.emit(uinput.ABS_X, 128)                # Center Y
    elif k == keymap['right']:
        device.emit(uinput.ABS_X, 128)                # Center Y

    #time.sleep(.02)    # Poll every 20ms (otherwise CPU load gets too high)

    return True


if True:
    listener = pynput.keyboard.Listener(
        on_press=on_press,
        on_release=on_release,
        )
    listener.start()  # start to listen on a separate thread
    listener.join()  # remove if main thread is polling self.keys
