
export default class RegisterFile {

    private readonly registers: Uint32Array;

    constructor() {

        this.registers = new Uint32Array(32);
    }

    private validateAddress(address: number): void {

        if (
            !Number.isInteger(address) ||
            address < 0 ||
            address >= 32
        ) {

            throw new RangeError(
                'Register address must be between 0 and 31'
            );
        }
    }

    public read(address: number): number {

        this.validateAddress(address);

        return this.registers[address]!;
    }

    public readPorts(
        rs1: number,
        rs2: number
    ): {
        readData1: number;
        readData2: number;
    } {

        return {

            readData1: this.read(rs1),

            readData2: this.read(rs2)
        };
    }

    public clock(
        rd: number,
        writeData: number,
        writeEnable: boolean
    ): void {

        this.validateAddress(rd);

        if (writeEnable && rd !== 0) {

            this.registers[rd] = writeData >>> 0;
        }
    }

    public reset(): void {

        this.registers.fill(0);
    }

    public getRegisters(): number[] {

        return Array.from(this.registers);
    }
}
