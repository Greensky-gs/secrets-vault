import { EnigmaMachine } from "../structures/Enigma";
import { generateEnigma } from "../structures/generate";

const get_xor_key = (input: string, key: string): string => {
	let res = key;
	while (res.length < input.length) res += key;
	return res;
}
const xorEncrypt = (input: string, inputkey: string) => {
	const key = get_xor_key(input, inputkey);
	let res = '';
	let i = 0;
	while (i < input.length) {
		const value1 = input[i].charCodeAt(0);
		const value2 = key[i].charCodeAt(0);

		const xorValue = value1 ^ value2;
		let xorValueAsHexString = xorValue.toString(16);

		if (xorValueAsHexString.length < 2) {
			xorValueAsHexString = "0" + xorValueAsHexString;
		}

		res += xorValueAsHexString;
		i++;
	}
	return res;
}
const xorDecrypt = (input: string, inputkey: string) => {
	const key = get_xor_key(input, inputkey);
	let res = '';
	let i = 0;
	while (i < input.length) {
		const substring = input.slice(i, i + 2);
		const value1 = parseInt(substring, 16);
		const value2 = key.charCodeAt(i / 2);

		const xorValue = value1 ^ value2;
		res += String.fromCharCode(xorValue);
		i+=2;
	}
	return res;
}

export const encrypt = ({ input, machine, vault_phrase }: { machine: EnigmaMachine, input: string, vault_phrase: string }) => {
	const xored = xorEncrypt(input, vault_phrase);

	const result = machine.digest(xored);
	machine.reset();

	return result;
}
export const decrypt = ({ input, machine, vault_phrase }: { machine: EnigmaMachine, input: string, vault_phrase: string }) => {
	const enigmed = machine.digest(input);
	machine.reset();

	const result = xorDecrypt(enigmed, vault_phrase);

	return result;
}

export const encrypt_credentials = ({ username, password }: {
	username: string;
	password: string;
}) => {
	let key = username;
	while (key.length < 16) {
		key+=username;
	}

	const machine = generateEnigma(key);
	return {
		username: encrypt({ input: username, machine: machine, vault_phrase: key }),
		password: encrypt({ input: password, machine: machine, vault_phrase: key })
	};
}
