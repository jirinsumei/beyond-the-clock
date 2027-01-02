
export interface ExampleProgram {

    name: string;

    description: string;

    instructions: readonly number[];
}


export const examplePrograms: readonly ExampleProgram[] = [

    {

        name: 'Arithmetic',

        description:
            'Demonstrates addition, immediate arithmetic, and shifting.',

        instructions: [

            0x00D00093, // addi x1, x0, 13

            0x2A500113, // addi x2, x0, 677

            0x002081B3, // add x3, x1, x2

            0xFA618213, // addi x4, x3, -90

            0x00221293  // slli x5, x4, 2
        ]
    },


    {

        name: 'Bitwise Logic',

        description:
            'Demonstrates bit masking, setting bits, and toggling bits.',

        instructions: [

            0x0AA00093, // addi x1, x0, 170

            0x00F0F113, // andi x2, x1, 15

            0x0F016193, // ori x3, x2, 240

            0x0FF1C213  // xori x4, x3, 255
        ]
    },


    {

        name: 'Shift Operations',

        description:
            'Compares logical and arithmetic shift operations.',

        instructions: [

            0xFF000093, // addi x1, x0, -16

            0x00209113, // slli x2, x1, 2

            0x0020D193, // srli x3, x1, 2

            0x4020D213  // srai x4, x1, 2
        ]
    },


    {

        name: 'Signed vs Unsigned',

        description:
            'Demonstrates how signedness affects integer comparisons.',

        instructions: [

            0xFFF00093, // addi x1, x0, -1

            0x00100113, // addi x2, x0, 1

            0x0020A1B3, // slt x3, x1, x2

            0x0020B233  // sltu x4, x1, x2
        ]
    }

];
