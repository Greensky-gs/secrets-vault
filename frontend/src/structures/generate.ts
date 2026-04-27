import { enigmaAlphabet, EnigmaMachine, EnigmaPlugboard, EnigmaReflector, EnigmaRotor } from "./Enigma"

const getAlphabetFromDigits = (a: number, b: number, limit = enigmaAlphabet.length) => {
	const alphabet = enigmaAlphabet.split('');
	const result: string[] = [];

	let index = a * b * (a % b) + Math.max(a * a, b * b, a * b, a + b);
	while (alphabet.length > 0 && limit > 0) {
		const selectedIndex = index % alphabet.length;
		result.push(alphabet[selectedIndex]);

		if (index % 2 == 0) index -= b;
		else index += a;

		alphabet.splice(selectedIndex, 1);
		limit--;
	}
	return result;
}
export const generateEnigma = (input: string) => {
	const workTable = input.split('').slice(0, 7).map(x => x.charCodeAt(0));

	const firstRotor = new EnigmaRotor(
		(workTable[0] % 11) * (workTable[1] % 13) + Math.min(workTable[0], workTable[1]),
		(workTable[0] * workTable[1] * (Math.max(workTable[0] % 14, workTable[1] % 17))),
		getAlphabetFromDigits(workTable[0], workTable[1]).join('')
	);
	const secondRotor = new EnigmaRotor(
		(workTable[2] % 61) * (workTable[3] % 51) + Math.min(workTable[2] + 1, workTable[3] + 5),
		(workTable[2] * workTable[3] * Math.min(workTable[0], workTable[1], workTable[2], workTable[3])),
		getAlphabetFromDigits(workTable[2], workTable[3]).join('')
	);
	const thirdRotor = new EnigmaRotor(
		(workTable[4] % 43) * (workTable[5] % 35) + Math.min(workTable[4], workTable[5] * 2),
		(workTable[4] * workTable[5] * Math.max(workTable[5] % workTable[4], workTable[4] % workTable[5])),
		getAlphabetFromDigits(workTable[4], workTable[5]).join('')
	);

	const reflectorArray = getAlphabetFromDigits(
		(workTable[0] * workTable[1]) % workTable[2] + 16,
		(workTable[3] * workTable[4]) % workTable[5] + 21
	);
	const pairs: [string, string][] = [];
	while (reflectorArray.length >= 2) {
		pairs.push([
			reflectorArray.pop() as string,
			reflectorArray.pop() as string
		]);
	}
	const reflector = new EnigmaReflector(pairs);

	const plugboardArray = getAlphabetFromDigits(
		Math.max((workTable[0] % workTable[2]) * workTable[5], workTable[6] ** 2),
		Math.min((workTable[1] % workTable[3]) * workTable[4], workTable[6] ** 2),
		Math.floor(enigmaAlphabet.length * 0.5)
	);
	const plugpairs: [string, string][] = [];
	while (plugboardArray.length >= 2) {
		plugpairs.push([
			plugboardArray.pop() as string,
			plugboardArray.pop() as string
		]);
	}
	const plugboard = new EnigmaPlugboard(plugpairs);

	return new EnigmaMachine({
		firstRotor, secondRotor, thirdRotor,
		reflector,
		plugboard
	});
}
