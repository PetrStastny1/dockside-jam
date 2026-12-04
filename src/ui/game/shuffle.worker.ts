// Shuffle runs off the main thread (BRIEF §3): the solver may visit thousands of states, and the screen cancels the
// worker after 2 000 ms or when it closes.

import { shuffle } from '../../game/logic/game.ts'
import type { Game } from '../../game/logic/types.ts'

addEventListener('message', (message: MessageEvent<Game>) => postMessage(shuffle(message.data)))
