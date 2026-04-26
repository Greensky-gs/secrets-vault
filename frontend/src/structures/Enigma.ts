export const enigmaAlphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 &\"'(-_)=~#{[|`\\^@]}°+€$%*,?;.:/!<>";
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
		this.firstRotor = options.firstRotor ?? new EnigmaRotor(0, 10, "Mx5*LF,K{l<s9kAP#|$.\'Q_H`oz72qg@?I&NT\"YO/ySR>^G°0bfv~3JjWw(}D]p1 iE[d:ZhV=+6m8ctUr4B\\a;X%!uCe)€n-");
		this.secondRotor = options.secondRotor ?? new EnigmaRotor(15, 10, "37Y$- ]JtD4CQ?a9#2!;u{}\'RU=odzx<wv&5(WyI.0m[HZMB6/E^%)\\XN°€b`cS_L:>Kp1n@rFVjh8P,A|+lgqOT~*kifG\"es");
		this.thirdRotor = options.thirdRotor ?? new EnigmaRotor(9, 19, "!TG+>L&\\w3#E%8m7\'Mfs\")-Y6b0t2z`Vn/j=J1X{i*luRp€CQWHk^g<$UFr;@|o 4Nv,[I:c5a]xy_?Dq~O.B(eh°SKAd9Z}P");
		this.reflector = options.reflector ?? new EnigmaReflector([
			[ '/', '$' ], [ 'i', 'D' ],  [ ' ', ';' ],
			[ 'Y', 'y' ], [ 'e', 'k' ],  [ 'V', 'b' ],
			[ 'h', '!' ], [ ',', '.' ],  [ '#', '`' ],
			[ 'S', '8' ], [ ']', '°' ],  [ "'", 'd' ],
			[ 'O', 'w' ], [ 'T', ':' ],  [ 'o', 'R' ],
			[ 'v', '1' ], [ 'H', 'P' ],  [ '3', 'L' ],
			[ '=', '_' ], [ '5', '(' ],  [ 'a', '0' ],
			[ '9', 'c' ], [ 'C', '-' ],  [ 'F', 'J' ],
			[ '}', '>' ], [ 'p', '{' ],  [ '7', '2' ],
			[ 'Z', '?' ], [ 'W', '4' ],  [ '6', '*' ],
			[ '|', 'r' ], [ ')', 'l' ],  [ '"', 'K' ],
			[ '@', 'M' ], [ 'm', 'I' ],  [ 'z', 't' ],
			[ 'n', 'A' ], [ 'Q', 'x' ],  [ '~', 'j' ],
			[ 'q', '€' ], [ '\\', '&' ], [ '^', '%' ],
			[ 'G', 'f' ], [ '[', '+' ],  [ 'N', 'g' ],
			[ 's', 'E' ], [ '<', 'X' ]
		]);
		this.plugboard = options.plugboard ?? new EnigmaPlugboard([
			[ '.', 'Q' ], [ 'J', 'C' ],
			[ 'T', 'u' ], [ 'l', 'c' ],
			[ 'G', 'o' ], [ '|', 'b' ],
			[ 'n', 'D' ], [ '4', '"' ],
			[ 'Y', '+' ], [ ')', 'p' ]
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
