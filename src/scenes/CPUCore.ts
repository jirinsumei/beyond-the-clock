
import BaseScene from './BaseScene';
import CircuitBoard from '../environment/CircuitBoard';
import Chip from '../environment/Chip';
import ALUPanel from '../ui/ALUPanel';
import RegisterFilePanel from '../ui/RegisterFilePanel';
import InstructionDecoderPanel from '../ui/InstructionDecoderPanel';
import InstructionMemoryPanel from '../ui/InstructionMemoryPanel';
import ProgramCounterPanel from '../ui/ProgramCounterPanel';
import ProcessorPanel from '../ui/ProcessorPanel';

export default class CPUCore extends BaseScene {

    private aluPanel!: ALUPanel;
    private registerFilePanel!: RegisterFilePanel;
    private instructionDecoderPanel!: InstructionDecoderPanel;
    private instructionMemoryPanel!: InstructionMemoryPanel;
    private programCounterPanel!: ProgramCounterPanel;
    private processorPanel!: ProcessorPanel;

    constructor() {
        super('CPUCore');
    }

    create() {

        this.cameras.main.setBackgroundColor('#0b1220');

        new CircuitBoard(this);

        this.chips = [

            new Chip(
                this, 50, 100,
                250, 100,
                'PROGRAM COUNTER', 0x64ffda,
                'PROGRAM COUNTER (PC)\n\n' +
                'Stores the address of the current ' +
                'instruction.\n\n' +
                'The next PC value depends on instruction ' +
                'length, branches and jumps.'
            ),

            new Chip(
                this, 355, 100,
                250, 100,
                'INSTRUCTION MEM', 0x64ffda,
                'INSTRUCTION MEMORY\n\n' +
                'Stores program instructions.\n\n' +
                'The processor uses the program counter ' +
                'to determine which instruction to fetch.'
            ),

            new Chip(
                this, 660, 100,
                250, 100,
                'CONTROL UNIT', 0xb49aff,
                'CONTROL UNIT\n\n' +
                'Decodes instructions and generates ' +
                'control signals for the processor datapath.'
            ),

            new Chip(
                this, 50, 360,
                250, 100,
                'REGISTER FILE', 0x82b9ff,
                'REGISTER FILE\n\n' +
                'Provides fast storage for operands ' +
                'and computation results.\n\n' +
                'RV32I contains 32 integer registers, ' +
                'each 32 bits wide.'
            ),

            new Chip(
                this, 660, 360,
                250, 100,
                'ALU', 0xffca76,
                'ARITHMETIC LOGIC UNIT\n\n' +
                'Performs arithmetic and logical operations, ' +
                'including addition, subtraction, AND, OR, ' +
                'XOR and shifts.'
            ),

            new Chip(
                this, 50, 500,
                250, 80,
                'BOOT ROM RETURN', 0x64ffda,
                'Return to Boot ROM.',
                'BootROM'
            ),

            new Chip(
                this, 660, 500,
                250, 80,
                'RESEARCH', 0xb49aff,
                'COMPUTER ARCHITECTURE RESEARCH\n\n' +
                'Exploring RISC-V processor architecture, ' +
                'digital hardware and on-chip communication.\n\n' +
                'Research exhibit under development.'
            ),

            new Chip(
                this,
                350, 360,
                260, 100,
                'PROCESSOR',
                0x64ffda,

                'Integrated RV32I processor demonstrating ' +
                'instruction fetch, decode, execution, ' +
                'and register writeback.'
            )

        ];

        this.add.text(30, 25, 'CPU CORE', {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#b49aff'
        });

        this.add.text(
            30, 65,
            'PROCESSOR ARCHITECTURE // SECTOR 01',
            {
                fontSize: '14px',
                fontFamily: 'monospace',
                color: '#8299ad'
            }
        );

        this.initializeScene(480, 320);

        this.aluPanel = new ALUPanel(this);

        this.registerFilePanel = new RegisterFilePanel(this);

        this.instructionDecoderPanel = new InstructionDecoderPanel(this);

        this.instructionMemoryPanel = new InstructionMemoryPanel(this);

        this.programCounterPanel = new ProgramCounterPanel(this);

        this.processorPanel = new ProcessorPanel(this);
    }

    protected override handleInteraction(chip: Chip) {

        if (chip.label === 'ALU') {

            this.aluPanel.open();
            return;
        }

        if (chip.label === 'REGISTER FILE') {

            this.registerFilePanel.open();
            return;
        }

        if (chip.label === 'CONTROL UNIT') {

            this.instructionDecoderPanel.open();
            return;
        }

        if (chip.label === 'PROGRAM COUNTER') {

            this.programCounterPanel.open();

            return;
        }

        if (chip.label === 'INSTRUCTION MEM') {

            this.instructionMemoryPanel.open();

            return;
        }

        if (chip.label === 'PROCESSOR') {

            this.processorPanel.open();

            return;
        }

        super.handleInteraction(chip);
    }

    protected override handleCustomPanel(
        interactPressed: boolean,
        escapePressed: boolean
    ): boolean {

        if (this.aluPanel.isOpen()) {

            if (interactPressed || escapePressed) {

                this.aluPanel.close();
            }

            return true;
        }

        if (this.registerFilePanel.isOpen()) {

            if (interactPressed || escapePressed) {

                this.registerFilePanel.close();
            }

            return true;
        }

        if (this.instructionDecoderPanel.isOpen()) {

            if (interactPressed || escapePressed) {

                this.instructionDecoderPanel.close();
            }

            return true;
        }

        if (this.programCounterPanel.isOpen()) {

            if (interactPressed || escapePressed) {

                this.programCounterPanel.close();
            }

            return true;
        }

        if (this.instructionMemoryPanel.isOpen()) {

            if (interactPressed || escapePressed) {

                this.instructionMemoryPanel.close();
            }

            return true;
        }


        if (this.processorPanel.isOpen()) {

            if (interactPressed || escapePressed) {

                this.processorPanel.close();
            }

            return true;
        }


        return false;
    }
}
