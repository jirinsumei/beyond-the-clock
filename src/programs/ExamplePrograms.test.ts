
import { describe, it, expect } from 'vitest';

import Processor from '../hardware/Processor';

import InstructionDecoder from '../hardware/InstructionDecoder';

import { examplePrograms } from './ExamplePrograms';

import type { ExampleProgram } from './ExamplePrograms';


describe('Example Programs', () => {

    function runProgram(
        program: ExampleProgram
    ): Processor {

        const processor = new Processor();

        processor.loadProgram(
            program.instructions
        );

        for (
            let i = 0;
            i < program.instructions.length;
            i++
        ) {

            processor.clock();
        }

        return processor;
    }


    it('contains four example programs', () => {

        expect(examplePrograms.length).toBe(4);
    });


    it('contains unique program names', () => {

        const names = examplePrograms.map(
            program => program.name
        );

        expect(new Set(names).size).toBe(
            names.length
        );
    });


    it.each(examplePrograms)(

        '$name contains valid instructions',

        program => {

            expect(
                program.instructions.length
            ).toBeGreaterThan(0);

            for (
                const instruction
                of program.instructions
            ) {

                const decoded =
                    InstructionDecoder.decode(
                        instruction
                    );

                expect(decoded.valid).toBe(true);
            }
        }
    );


    it('executes the arithmetic program', () => {

        const processor = runProgram(
            examplePrograms[0]!
        );

        expect(processor.readRegister(1)).toBe(13);

        expect(processor.readRegister(2)).toBe(677);

        expect(processor.readRegister(3)).toBe(690);

        expect(processor.readRegister(4)).toBe(600);

        expect(processor.readRegister(5)).toBe(2400);
    });


    it('executes the bitwise logic program', () => {

        const processor = runProgram(
            examplePrograms[1]!
        );

        expect(processor.readRegister(1)).toBe(170);

        expect(processor.readRegister(2)).toBe(10);

        expect(processor.readRegister(3)).toBe(250);

        expect(processor.readRegister(4)).toBe(5);
    });


    it('executes the shift operations program', () => {

        const processor = runProgram(
            examplePrograms[2]!
        );

        expect(
            processor.readRegister(1)
        ).toBe(0xFFFFFFF0);

        expect(
            processor.readRegister(2)
        ).toBe(0xFFFFFFC0);

        expect(
            processor.readRegister(3)
        ).toBe(0x3FFFFFFC);

        expect(
            processor.readRegister(4)
        ).toBe(0xFFFFFFFC);
    });


    it('executes the signed comparison program', () => {

        const processor = runProgram(
            examplePrograms[3]!
        );

        expect(
            processor.readRegister(1)
        ).toBe(0xFFFFFFFF);

        expect(processor.readRegister(2)).toBe(1);

        expect(processor.readRegister(3)).toBe(1);

        expect(processor.readRegister(4)).toBe(0);
    });


    it.each(examplePrograms)(

        '$name completes in the expected clock cycles',

        program => {

            const processor = runProgram(program);

            expect(processor.getCycle()).toBe(
                program.instructions.length
            );

            expect(processor.getPC()).toBe(
                program.instructions.length * 4
            );
        }
    );


    it.each(examplePrograms)(

        '$name preserves the zero register',

        program => {

            const processor = runProgram(program);

            expect(
                processor.readRegister(0)
            ).toBe(0);
        }
    );


    it('resets and reexecutes a program correctly', () => {

        const program = examplePrograms[0]!;

        const processor = runProgram(program);

        const expected = processor.getRegisters();

        processor.reset();

        expect(processor.getPC()).toBe(0);

        expect(processor.getCycle()).toBe(0);

        expect(processor.getRegisters()).toEqual(
            Array(32).fill(0)
        );

        for (
            let i = 0;
            i < program.instructions.length;
            i++
        ) {

            processor.clock();
        }

        expect(
            processor.getRegisters()
        ).toEqual(expected);
    });


    it('keeps separate processor instances independent', () => {

        const first = runProgram(
            examplePrograms[0]!
        );

        const second = runProgram(
            examplePrograms[1]!
        );

        expect(first.readRegister(1)).toBe(13);

        expect(second.readRegister(1)).toBe(170);

        expect(first.readRegister(5)).toBe(2400);

        expect(second.readRegister(5)).toBe(0);
    });

});
