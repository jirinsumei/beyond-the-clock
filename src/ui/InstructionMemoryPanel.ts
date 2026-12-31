
import Phaser from 'phaser';

import ProgramCounter from '../hardware/ProgramCounter';
import InstructionMemory from '../hardware/InstructionMemory';
import InstructionDecoder from '../hardware/InstructionDecoder';


export default class InstructionMemoryPanel {

    private scene: Phaser.Scene;
    private container: Phaser.GameObjects.Container;

    private programCounter = new ProgramCounter();

    private memory = new InstructionMemory(256);

    private readonly exampleProgram = [

        0x002081B3,
        0x40218233,
        0x001242B3,
        0x0022F333,
        0x003363B3,
        0x00139433,
        0x002454B3,
        0x00148533
    ];

    private readonly wordsPerPage = 8;

    private page = 0;
    private cycle = 0;

    private memoryRows: Phaser.GameObjects.Text[] = [];

    private pcDisplay!: Phaser.GameObjects.Text;
    private instructionDisplay!: Phaser.GameObjects.Text;
    private assemblyDisplay!: Phaser.GameObjects.Text;

    private cycleDisplay!: Phaser.GameObjects.Text;
    private pageDisplay!: Phaser.GameObjects.Text;
    private statusDisplay!: Phaser.GameObjects.Text;

    private clockButton!: Phaser.GameObjects.Text;


    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(480, 320);

        this.container.setDepth(200);

        this.memory.loadProgram(this.exampleProgram);

        this.createBackground();
        this.createHeader();
        this.createFetchDisplay();
        this.createMemoryTable();
        this.createPagination();
        this.createControls();
        this.createFooter();

        this.refresh();

        this.container.setVisible(false);
    }


    private createText(
        x: number,
        y: number,
        content: string,
        size: number = 14,
        color: string = '#c3dce4'
    ): Phaser.GameObjects.Text {

        const text = this.scene.add.text(
            x, y, content,
            {
                fontFamily: 'monospace',
                fontSize: `${size}px`,
                color
            }
        );

        this.container.add(text);

        return text;
    }


    private createButton(
        x: number,
        y: number,
        content: string,
        callback: () => void
    ): Phaser.GameObjects.Text {

        const button = this.createText(
            x, y, content
        );

        button.setPadding(8, 5);

        button.setBackgroundColor('#172631');

        button.setInteractive({
            useHandCursor: true
        });

        button.on('pointerdown', callback);

        return button;
    }


    private createBackground(): void {

        const overlay = this.scene.add.rectangle(
            0, 0, 960, 640,
            0x000000, 0.85
        );

        overlay.setInteractive();

        const background = this.scene.add.rectangle(
            0, 0, 880, 600,
            0x0b1822
        );

        background.setStrokeStyle(2, 0x64ffda);

        this.container.add([
            overlay,
            background
        ]);
    }


    private createHeader(): void {

        this.createText(
            -410, -280,
            'INSTRUCTION MEMORY',
            24, '#64ffda'
        );

        this.createText(
            -410, -248,
            'RV32I // FETCH AND DECODE TERMINAL',
            13, '#8299ad'
        );

        this.cycleDisplay = this.createText(
            280, -275,
            'CLK: 0',
            18, '#64ffda'
        );
    }


    private createFetchDisplay(): void {

        const graphics = this.scene.add.graphics();

        this.container.add(graphics);

        const blocks = [

            { x: -410, color: 0x82b9ff },
            { x: -130, color: 0x64ffda },
            { x: 150, color: 0xb99cff }
        ];

        blocks.forEach(block => {

            graphics.lineStyle(2, block.color);

            graphics.strokeRoundedRect(
                block.x, -215,
                250, 75,
                5
            );
        });


        graphics.lineStyle(2, 0x64ffda);

        graphics.beginPath();

        graphics.moveTo(-160, -177);
        graphics.lineTo(-130, -177);

        graphics.moveTo(120, -177);
        graphics.lineTo(150, -177);

        graphics.strokePath();


        this.createText(
            -398, -205,
            'PROGRAM COUNTER',
            13, '#82b9ff'
        );

        this.pcDisplay = this.createText(
            -398, -180,
            '',
            20, '#82b9ff'
        );


        this.createText(
            -118, -205,
            'FETCHED INSTRUCTION',
            13, '#64ffda'
        );

        this.instructionDisplay = this.createText(
            -118, -180,
            '',
            20, '#64ffda'
        );


        this.createText(
            162, -205,
            'DECODED ASSEMBLY',
            13, '#b99cff'
        );

        this.assemblyDisplay = this.createText(
            162, -180,
            '',
            16, '#b99cff'
        );
    }


    private createMemoryTable(): void {

        this.createText(
            -410, -120,
            'MEMORY CONTENTS // 256 WORDS / 1 KiB',
            14, '#64ffda'
        );

        const header =

            '   ADDRESS'.padEnd(19) +
            'MACHINE CODE'.padEnd(18) +
            'ASSEMBLY';

        this.createText(
            -410, -94,
            header,
            14, '#8299ad'
        );


        for (let i = 0; i < this.wordsPerPage; i++) {

            const row = this.createText(
                -410,
                -70 + i * 30,
                '',
                15
            );

            row.setFixedSize(820, 27);

            row.setPadding(6, 4);

            row.setBackgroundColor('#172631');

            this.memoryRows.push(row);
        }
    }


    private createPagination(): void {

        this.createButton(
            -410, 180,
            '< PREV',
            () => {

                if (this.page > 0) {

                    this.page--;

                    this.refresh();
                }
            }
        );


        this.createButton(
            -295, 180,
            'NEXT >',
            () => {

                if (this.page < this.getPageCount() - 1) {

                    this.page++;

                    this.refresh();
                }
            }
        );


        this.pageDisplay = this.createText(
            -165, 186,
            '',
            14, '#8299ad'
        );


        this.createButton(
            235, 180,
            'LOCATE PC',
            () => {

                this.locatePC();

                this.refresh();
            }
        );
    }


    private createControls(): void {

        this.clockButton = this.createButton(
            -410, 218,
            'PULSE CLOCK',
            () => this.pulseClock()
        );


        this.createButton(
            -250, 218,
            'RESET PC',
            () => this.resetPC()
        );


        this.createButton(
            -110, 218,
            'LOAD PROGRAM',
            () => this.loadExampleProgram()
        );


        this.createButton(
            80, 218,
            'CLEAR MEMORY',
            () => {

                this.memory.clear();

                this.refresh();
            }
        );
    }


    private createFooter(): void {

        this.statusDisplay = this.createText(
            -410, 265,
            '',
            12, '#8299ad'
        );

        this.createText(
            240, 265,
            '[ E / ESC ] CLOSE',
            13, '#8299ad'
        );
    }


    private getPageCount(): number {

        return Math.ceil(
            this.memory.getCapacity() /
            this.wordsPerPage
        );
    }


    private locatePC(): void {

        const index = (

            this.programCounter.read() -
            this.memory.getBaseAddress()

        ) / 4;

        this.page = Math.floor(
            index / this.wordsPerPage
        );
    }


    private pulseClock(): void {

        const next = this.programCounter.nextAddress();

        const memoryEnd =

            this.memory.getBaseAddress() +
            this.memory.getCapacity() * 4;

        // Prevent the demonstration from fetching
        // beyond the available instruction memory.

        if (next >= memoryEnd) {

            this.statusDisplay.setText(
                'Memory boundary reached. Reset PC.'
            );

            this.statusDisplay.setColor('#ffca76');

            return;
        }


        this.programCounter.clock();

        this.cycle++;

        this.locatePC();

        this.refresh();


        this.scene.tweens.killTweensOf(
            this.clockButton
        );

        this.clockButton.setAlpha(0.4);

        this.scene.tweens.add({

            targets: this.clockButton,

            alpha: 1,

            duration: 180
        });
    }


    private resetPC(): void {

        this.programCounter.reset();

        this.cycle = 0;

        this.locatePC();

        this.refresh();
    }


    private loadExampleProgram(): void {

        this.memory.clear();

        this.memory.loadProgram(
            this.exampleProgram
        );

        this.resetPC();
    }


    private toHex(value: number): string {

        return '0x' + (value >>> 0)
            .toString(16)
            .toUpperCase()
            .padStart(8, '0');
    }


    private toAssembly(instruction: number): string {

        const decoded =
            InstructionDecoder.decode(instruction);

        if (!decoded.valid || !decoded.aluOperation) {

            return 'UNSUPPORTED';
        }

        return (

            `${decoded.aluOperation.toLowerCase()} ` +
            `x${decoded.rd}, ` +
            `x${decoded.rs1}, ` +
            `x${decoded.rs2}`
        );
    }


    private refresh(): void {

        // FETCH: PC supplies the memory address.

        const currentPC =
            this.programCounter.read();


        // Instruction memory supplies the machine code.

        const instruction =
            this.memory.read(currentPC);


        // DECODE: Interpret the fetched instruction.

        const decoded =
            InstructionDecoder.decode(instruction);


        this.pcDisplay.setText(
            this.toHex(currentPC)
        );

        this.instructionDisplay.setText(
            this.toHex(instruction)
        );

        this.assemblyDisplay.setText(
            this.toAssembly(instruction)
        );

        this.assemblyDisplay.setColor(

            decoded.valid
                ? '#b99cff'
                : '#ffca76'
        );


        // Refresh the visible memory page.

        const firstIndex =
            this.page * this.wordsPerPage;

        this.memoryRows.forEach((row, i) => {

            const index = firstIndex + i;

            if (index >= this.memory.getCapacity()) {

                row.setText('');

                return;
            }

            const address =

                this.memory.getBaseAddress() +
                index * 4;

            const word = this.memory.read(address);

            const selected = address === currentPC;

            const marker = selected ? '>' : ' ';

            const line =

                `${marker} ${this.toHex(address)}`.padEnd(19) +
                this.toHex(word).padEnd(18) +
                this.toAssembly(word);

            row.setText(line);

            row.setColor(

                selected
                    ? '#64ffda'
                    : '#c3dce4'
            );

            row.setBackgroundColor(

                selected
                    ? '#16443f'
                    : '#172631'
            );
        });


        this.pageDisplay.setText(
            `PAGE ${this.page + 1}/${this.getPageCount()}`
        );

        this.cycleDisplay.setText(
            `CLK: ${this.cycle}`
        );

        const wordIndex = (

            currentPC - this.memory.getBaseAddress()

        ) / 4;

        this.statusDisplay.setText(

            `WORD INDEX: ${wordIndex} | ` +
            `VALID: ${decoded.valid ? 1 : 0}`
        );

        this.statusDisplay.setColor(

            decoded.valid
                ? '#64ffda'
                : '#ffca76'
        );
    }


    public open(): void {

        this.refresh();

        this.container.setVisible(true);
    }


    public close(): void {

        this.container.setVisible(false);
    }


    public isOpen(): boolean {

        return this.container.visible;
    }
}
