
export default class InstructionMemory {

    private readonly memory: Uint32Array;

    private readonly baseAddress: number;


    constructor(
        capacity: number = 256,
        baseAddress: number = 0
    ) {

        if (
            !Number.isInteger(capacity) ||
            capacity <= 0
        ) {

            throw new RangeError(
                'Memory capacity must be a positive integer'
            );
        }

        if (
            !Number.isInteger(baseAddress) ||
            baseAddress < 0 ||
            baseAddress > 0xFFFFFFFF ||
            baseAddress % 4 !== 0
        ) {

            throw new RangeError(
                'Invalid memory base address'
            );
        }

        if (
            baseAddress + capacity * 4 > 0x100000000
        ) {

            throw new RangeError(
                'Memory exceeds the 32-bit address space'
            );
        }

        this.memory = new Uint32Array(capacity);

        this.baseAddress = baseAddress;
    }


    private addressToIndex(address: number): number {

        if (
            !Number.isInteger(address) ||
            address < 0 ||
            address > 0xFFFFFFFF
        ) {

            throw new RangeError(
                'Invalid 32-bit memory address'
            );
        }

        if (address % 4 !== 0) {

            throw new RangeError(
                'Instruction address must be 4-byte aligned'
            );
        }

        const offset = address - this.baseAddress;

        const index = offset / 4;

        if (
            index < 0 ||
            index >= this.memory.length
        ) {

            throw new RangeError(
                'Instruction address is outside memory'
            );
        }

        return index;
    }


    public read(address: number): number {

        const index = this.addressToIndex(address);

        return this.memory[index]!;
    }


    public loadProgram(
        instructions: readonly number[],
        startAddress: number = this.baseAddress
    ): void {

        const startIndex =
            this.addressToIndex(startAddress);

        if (
            startIndex + instructions.length >
            this.memory.length
        ) {

            throw new RangeError(
                'Program exceeds memory capacity'
            );
        }

        instructions.forEach(
            (instruction, offset) => {

                this.memory[startIndex + offset] =
                    instruction >>> 0;
            }
        );
    }


    public getCapacity(): number {

        return this.memory.length;
    }


    public getBaseAddress(): number {

        return this.baseAddress;
    }


    public getInstructions(): number[] {

        return Array.from(this.memory);
    }


    public clear(): void {

        this.memory.fill(0);
    }
}
