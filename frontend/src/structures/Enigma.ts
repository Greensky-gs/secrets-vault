export const enigmaAlphabet = "abcdef0123456789";
const enigmaAlphabetLength = enigmaAlphabet.length;

export class EnigmaRotor {
	private index: number;
	private notchIndex: number;
	
	private resetData: { index: number; };
	private wiring: string; // sends enigma[i] to wiring[i], basically

	constructor(notchPosition: number, startIndex: number, wiring: string) {
		this.index = startIndex % enigmaAlphabetLength;
		this.notchIndex = notchPosition % enigmaAlphabetLength;
		this.wiring = wiring;

		this.resetData = {
			index: this.index
		};
	}

	public forward(input: string) {
		const positionInAlphabet = enigmaAlphabet.indexOf(input[0]);
		const newIndex = (this.index + positionInAlphabet) % enigmaAlphabetLength;

		return this.wiring[newIndex];
	}
	public backward(input: string) {
		const positionInAlphabet = this.wiring.indexOf(input[0]);
		const newIndex = (positionInAlphabet - this.index + enigmaAlphabetLength) % enigmaAlphabetLength;

		return enigmaAlphabet[newIndex];
	}
	public turn() {
		this.index = (this.index + 1) % enigmaAlphabetLength;
	}
	public get isAtNotch() {
		return this.index == this.notchIndex;
	}
	public reset() {
		this.index = this.resetData.index;
	}
}
export class EnigmaReflector {
	private map: Record<string, string>;

	constructor(input: [string, string][]) {
		this.map = {};
		for (const [key, value] of input) {
			if (!!this.map[key]) {
				this.map = {};
				console.log(`Duplicate for key ${key}`);
				break;
			}
			if (Object.keys(this.map).some((k) => this.map[k] == value)) {
				this.map = {};
				console.log(`Duplicate antecedent for value ${value}`);
				break;
			}
			this.map[key] = value;
			this.map[value] = key;
		}
	}
	public convert(input: string) {
		return this.map[input[0]] ?? input[0];
	}
}
export class EnigmaPlugboard {
	private map: Record<string, string>;

	constructor(input: [string, string][]) {
		this.map = {};
		for (const [key, value] of input) {
			if (!!this.map[key]) {
				this.map = {};
				console.log(`Duplicate for key ${key}`);
				break;
			}
			if (Object.keys(this.map).some((k) => this.map[k] == value)) {
				this.map = {};
				console.log(`Duplicate antecedent for value ${value}`);
				break;
			}
			this.map[key] = value;
			this.map[value] = key;
		}
	}
	public convert(input: string) {
		return this.map[input[0]] ?? input[0];
	}
}

export interface EnigmaMachineOptions {
	firstRotor?: EnigmaRotor;
	secondRotor?: EnigmaRotor;
	thirdRotor?: EnigmaRotor;
	reflector?: EnigmaReflector;
	plugboard?: EnigmaPlugboard;
}
export class EnigmaMachine {
	private firstRotor: EnigmaRotor;
	private secondRotor: EnigmaRotor;
	private thirdRotor: EnigmaRotor;
	private reflector: EnigmaReflector;
	private plugboard: EnigmaPlugboard;

	constructor(options: EnigmaMachineOptions) {
		this.firstRotor = options.firstRotor ?? new EnigmaRotor(0, 10, "4a80b51cf379e6f2");
		this.secondRotor = options.secondRotor ?? new EnigmaRotor(15, 10, "056c72483fbeda1");
		this.thirdRotor = options.thirdRotor ?? new EnigmaRotor(9, 19, "8c716b3e0f25da49");
		this.reflector = options.reflector ?? new EnigmaReflector([
			[ '5', '3' ],
			[ 'e', '0' ],
			[ 'f', 'a' ],
			[ '6', 'c' ],
			[ 'd', 'b' ],
			[ '2', '1' ],
			[ '9', '4' ],
			[ '7', '8' ]
		]);
		this.plugboard = options.plugboard ?? new EnigmaPlugboard([
			[ '5', '9' ],
			[ '0', 'b' ],
			[ 'c', '2' ],
			[ 'f', '3' ],
			[ 'a', '6' ],
			[ 'e', 'd' ],
			[ '1', '8' ],
			[ '7', '4' ]
		]);
	}

	public digest(input: string) {
		let result = "";

		for (const char of input) {
			result += this.convert(char);
			this.turn();
		}

		return result;
	}

	private convert(input: string) {
		const plugged = this.plugboard.convert(input);
		const firstCycle = this.thirdRotor.forward(this.secondRotor.forward(this.firstRotor.forward(plugged)));
		const reflected = this.reflector.convert(firstCycle);
		const returnCycle = this.firstRotor.backward(this.secondRotor.backward(this.thirdRotor.backward(reflected)));
		const pluggedback = this.plugboard.convert(returnCycle);

		return pluggedback;
	}
	private turn() {
		this.firstRotor.turn();
		if (this.firstRotor.isAtNotch) {
			this.secondRotor.turn();
		}
		if (this.secondRotor.isAtNotch) {
			this.thirdRotor.turn();
		}
	}
	public reset() {
		this.firstRotor.reset();
		this.secondRotor.reset();
		this.thirdRotor.reset();	
	}
}
