
import type {
    DecodedInstruction
} from '../hardware/InstructionDecoder';


export default class InstructionFormatter {

    public static toAssembly(
        decoded: DecodedInstruction
    ): string {

        if (
            !decoded.valid ||
            decoded.mnemonic === null
        ) {

            return 'UNSUPPORTED';
        }


        const mnemonic =
            decoded.mnemonic.toLowerCase();


        if (decoded.useImmediate) {

            return (

                `${mnemonic} ` +

                `x${decoded.rd}, ` +

                `x${decoded.rs1}, ` +

                `${decoded.immediate}`
            );
        }


        return (

            `${mnemonic} ` +

            `x${decoded.rd}, ` +

            `x${decoded.rs1}, ` +

            `x${decoded.rs2}`
        );
    }
}
