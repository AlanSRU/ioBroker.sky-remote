'use strict';

// Answer of the message "help" for AI agents and script authors:
// https://github.com/ioBroker/ioBroker.docs/blob/master/docs/en/dev/adapterhelp.md
// Keep it true for the code: onMessage in main.js, the button list and lib/sky-remote.js.

/**
 * The commands onMessage answers; write = it changes something
 *
 * @type {{ command: string; write: boolean }[]}
 */
const COMMANDS = [{ command: 'help', write: false }];

const HELP = `ioBroker.sky-remote: controls a Sky set-top box (Sky Q, Sky+HD) on the local network by sending remote-control
key presses over TCP. An agent can switch the box between standby and on, change channels, navigate the menus and
control playback. The box reports nothing back: the adapter cannot read the current channel, programme or menu.

Commands (sendTo sky-remote.0):
- help {}: this text; answer {help, commands}
All control is done by writing states, not by commands.

States (sky-remote.0.*):
- buttons.<name> (boolean, write-only): write true with ack false to press that key once; false is ignored. Names:
  power, tvguide, boxoffice, services, interactive, help, up, down, left, right, select, backup, text, i, red, green,
  yellow, blue, 0 to 9, play, pause, stop, rewind, fastforward, record, channelup, channeldown, home, sky.
- sendSequence (string): write key names separated by commas, with ack false, to press them in order 0.5 s apart,
  e.g. "1,0,1" tunes to channel 101 and "tvguide" opens the TV guide. The button names above are
  accepted, plus dismiss (= backup), sidebar (= interactive) and search (= services). An unknown name stops the
  sequence there. Writing the same value again sends it again.
- info.connection (boolean, read-only): whether the box accepted a connection on its control port, checked every
  60 s by default (5 to 300 s in the settings) and after every key press. It can stay true in standby, so it does
  not tell whether the box is switched on.

How to talk to the user:
- If there are several sky-remote instances, ask which box (room) is meant.
- power toggles between standby and on; there is no separate on or off. The adapter cannot see which state the box
  is in, so press power only when the user asks to switch the box on or off, and do not press it twice.
- Press record only on the user's explicit request.
- A key press is not confirmed. Errors show in the adapter log; a failed connection also sets info.connection to
  false. Say that the keys were sent, not that the channel or the menu has changed.`;

module.exports = { COMMANDS, HELP };
