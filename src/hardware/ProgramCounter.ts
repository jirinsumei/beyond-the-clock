
export default class ProgramCounter {

    private pc: number;

    private readonly resetAddress: number;


    constructor(resetAddress: number = 0) {

        this.validateAddress(resetAddress);

        this.resetAddress = resetAddress;

        this.pc = resetAddress;
    }


    private validateAddress(address: number): void {

        if (
            !Number.isInteger(address) ||
            address < 0 ||
            address > 0xFFFFFFFF
        ) {

            throw new RangeError(
                'Address must be an unsigned 32-bit integer'
            );
        }

        if (address % 4 !== 0) {

            throw new RangeError(
                'Instruction address must be 4-byte aligned'
            );
        }
    }


    public read(): number {

        return this.pc;
    }


    public nextAddress(
        enable: boolean = true,
        jump: boolean = false,
        target: number = 0
    ): number {

        if (!enable) {

            return this.pc;
        }

        if (jump) {

            this.validateAddress(target);

            return target;
        }

        return (this.pc + 4) >>> 0;
    }


    public clock(
        enable: boolean = true,
        jump: boolean = false,
        target: number = 0
    ): void {

        this.pc = this.nextAddress(
            enable,
            jump,
            target
        );
    }


    public reset(): void {

        this.pc = this.resetAddress;
    }
}
