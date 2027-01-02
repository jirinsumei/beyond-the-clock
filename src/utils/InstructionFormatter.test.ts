
import { describe, it, expect } from 'vitest';

import InstructionFormatter from './InstructionFormatter';

import InstructionDecoder from '../hardware/InstructionDecoder';


describe('Instruction Formatter', () => {

    it.each([

        [0x01468B33, 'add x22, x13, x20'],

        [0x41468B33, 'sub x22, x13, x20'],

        [0x00D00093, 'addi x1, x0, 13'],

        [0x2A500113, 'addi x2, x0, 677'],

        [0xFA618213, 'addi x4, x3, -90'],

        [0x00221293, 'slli x5, x4, 2'],

        [0x4050D193, 'srai x3, x1, 5'],

        [0xFFF0B193, 'sltiu x3, x1, -1'],

        [0x03468B33, 'UNSUPPORTED'],

        [0x00000000, 'UNSUPPORTED']

    ] as const)(

        'formats instruction %i correctly',

        (instruction, expected) => {

            const decoded =
                InstructionDecoder.decode(instruction);

            expect(
                InstructionFormatter.toAssembly(decoded)
            ).toBe(expected);
        }
    );

});
