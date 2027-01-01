
import ProgramCounter from './ProgramCounter';
import InstructionMemory from './InstructionMemory';
import InstructionDecoder from './InstructionDecoder';
import RegisterFile from './RegisterFile';
import ALU from './ALU';

import type { DecodedInstruction } from './InstructionDecoder';
import type { ALUResult } from './ALU';


export interface ExecutionState {

    pc: number;

    instruction: number;

    decoded: DecodedInstruction;

    operandA: number;
    operandB: number;

    aluResult: ALUResult | null;

    nextPC: number;

    writeEnable: boolean;
}


export default class Processor {

    private readonly programCounter: ProgramCounter;

    private readonly instructionMemory: InstructionMemory;

    private readonly registerFile: RegisterFile;

    private cycle = 0;


    constructor(
        memoryCapacity: number = 256,
        resetAddress: number = 0
    ) {

        this.programCounter =
            new ProgramCounter(resetAddress);

        this.instructionMemory =
            new InstructionMemory(
                memoryCapacity,
                resetAddress
            );

        this.registerFile =
            new RegisterFile();
    }


    public loadProgram(
        instructions: readonly number[],
        startAddress: number =
            this.instructionMemory.getBaseAddress()
    ): void {

        this.instructionMemory.loadProgram(
            instructions,
            startAddress
        );
    }


    public initializeRegister(
        address: number,
        value: number
    ): void {

        this.registerFile.clock(
            address,
            value,
            true
        );
    }


    public evaluate(): ExecutionState {

        // FETCH

        const pc =
            this.programCounter.read();

        const instruction =
            this.instructionMemory.read(pc);


        // DECODE

        const decoded =
            InstructionDecoder.decode(instruction);


        // READ REGISTER OPERANDS

        const operands =
            this.registerFile.readPorts(
                decoded.rs1,
                decoded.rs2
            );

        const operandA = operands.readData1;

        const operandB = decoded.useImmediate
            ? decoded.immediate >>> 0
            : operands.readData2;


        // EXECUTE

        let aluResult: ALUResult | null = null;

        if (
            decoded.valid &&
            decoded.aluOperation !== null
        ) {

            aluResult = ALU.execute(
                operandA,
                operandB,
                decoded.aluOperation,
                32
            );
        }


        // GENERATE CONTROL SIGNALS

        const writeEnable =
            decoded.valid &&
            decoded.regWrite &&
            aluResult !== null;


        const nextPC =
            this.programCounter.nextAddress(
                decoded.valid
            );


        return {

            pc,

            instruction,

            decoded,

            operandA,

            operandB,

            aluResult,

            nextPC,

            writeEnable
        };
    }


    public clock(): ExecutionState {

        const state = this.evaluate();


        // Stop execution on unsupported instructions.

        if (
            !state.decoded.valid ||
            state.aluResult === null
        ) {

            throw new Error(
                'Unsupported instruction at PC: 0x' +
                state.pc.toString(16)
            );
        }


        // WRITEBACK

        this.registerFile.clock(

            state.decoded.rd,

            state.aluResult.result,

            state.writeEnable
        );


        // UPDATE PROGRAM COUNTER

        this.programCounter.clock();

        this.cycle++;


        return state;
    }


    public getPC(): number {

        return this.programCounter.read();
    }


    public getCycle(): number {

        return this.cycle;
    }


    public readRegister(address: number): number {

        return this.registerFile.read(address);
    }


    public getRegisters(): number[] {

        return this.registerFile.getRegisters();
    }


    public getInstructions(): number[] {

        return this.instructionMemory.getInstructions();
    }


    public reset(): void {

        this.programCounter.reset();

        this.registerFile.reset();

        this.cycle = 0;
    }
}
