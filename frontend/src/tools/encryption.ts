import { EnigmaMachine } from "../structures/Enigma";

export const encrypt = ({ input, machine, vault_phrase }: { machine: EnigmaMachine, input: string, vault_phrase: string }) => {
	const result = machine.digest(input);
	machine.reset();

	return result;
}
export const decrypt = ({ input, machine, vault_phrase }: { machine: EnigmaMachine, input: string, vault_phrase: string }) => {
	const result = machine.digest(input);
	machine.reset();

	return result;
}
