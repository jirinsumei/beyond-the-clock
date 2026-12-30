
import Phaser from 'phaser';

import ProgramCounter from '../hardware/ProgramCounter';


export default class ProgramCounterPanel {

    private scene: Phaser.Scene;
    private container: Phaser.GameObjects.Container;

    private programCounter = new ProgramCounter();

    private enable = true;
    private jump = false;
    private target = 0x10;
    private cycle = 0;

    private targetBits: Phaser.GameObjects.Text[] = [];

    private currentDisplay!: Phaser.GameObjects.Text;
    private nextDisplay!: Phaser.GameObjects.Text;
    private targetDisplay!: Phaser.GameObjects.Text;

    private enableButton!: Phaser.GameObjects.Text;
    private jumpButton!: Phaser.GameObjects.Text;

    private cycleDisplay!: Phaser.GameObjects.Text;
    private statusDisplay!: Phaser.GameObjects.Text;
    private clockButton!: Phaser.GameObjects.Text;

    private datapath!: Phaser.GameObjects.Graphics;


    constructor(scene: Phaser.Scene) {

        this.scene = scene;

        this.container = scene.add.container(480, 320);

        this.container.setDepth(200);

        this.createBackground();
        this.createHeader();
        this.createAddressDisplays();
        this.createDatapath();
        this.createTargetBits();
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

        background.setStrokeStyle(2, 0x82b9ff);

        this.container.add([
            overlay,
            background
        ]);
    }


    private createHeader(): void {

        this.createText(
            -410, -280,
            'PROGRAM COUNTER',
            24, '#82b9ff'
        );

        this.createText(
            -410, -248,
            'RV32I // INSTRUCTION ADDRESS GENERATION',
            13, '#8299ad'
        );

        this.cycleDisplay = this.createText(
            280, -275,
            'CLK: 0',
            18, '#64ffda'
        );
    }


    private createAddressDisplays(): void {

        this.createText(
            -410, -215,
            'CURRENT PC (Q)',
            14, '#82b9ff'
        );

        this.currentDisplay = this.createText(
            -410, -192,
            '',
            24, '#82b9ff'
        );

        this.createText(
            20, -215,
            'NEXT PC (D)',
            14, '#64ffda'
        );

        this.nextDisplay = this.createText(
            20, -192,
            '',
            24, '#64ffda'
        );
    }


    private createDatapath(): void {

        this.datapath = this.scene.add.graphics();

        this.container.add(this.datapath);

        this.createText(
            -390, -140,
            'PC + 4',
            14
        );

        this.createText(
            -390, -95,
            'JUMP TARGET',
            14
        );

        this.createText(
            -390, -50,
            'HOLD PC',
            14
        );

        this.createText(
            -28, -94,
            'MUX',
            16, '#b99cff'
        );

        this.createText(
            245, -105,
            'PC REGISTER',
            14, '#82b9ff'
        );

        this.createText(
            275, -80,
            '32 BITS',
            12, '#8299ad'
        );
    }


    private drawDatapath(): void {

        const g = this.datapath;

        g.clear();

        const sequential = this.enable && !this.jump;
        const jumping = this.enable && this.jump;
        const holding = !this.enable;

        const paths = [

            { y: -130, active: sequential },
            { y: -85, active: jumping },
            { y: -40, active: holding }
        ];

        paths.forEach(path => {

            const color = path.active
                ? 0x64ffda
                : 0x34515b;

            g.lineStyle(
                path.active ? 3 : 1,
                color
            );

            g.strokeRoundedRect(
                -410,
                path.y - 18,
                200,
                36,
                4
            );

            g.beginPath();

            g.moveTo(-210, path.y);
            g.lineTo(-120, path.y);
            g.lineTo(-120, -85);
            g.lineTo(-60, -85);

            g.strokePath();
        });


        // Address selection multiplexer.

        g.lineStyle(2, 0xb99cff);

        g.beginPath();

        g.moveTo(-60, -140);
        g.lineTo(40, -110);
        g.lineTo(40, -60);
        g.lineTo(-60, -30);
        g.closePath();

        g.strokePath();


        // Selected address enters the PC register.

        g.lineStyle(3, 0x64ffda);

        g.beginPath();

        g.moveTo(40, -85);
        g.lineTo(220, -85);

        g.strokePath();


        // Program counter register.

        g.lineStyle(2, 0x82b9ff);

        g.strokeRoundedRect(
            220, -125,
            180, 80,
            5
        );
    }


    private createTargetBits(): void {

        this.createText(
            -410, 0,
            'JUMP TARGET ADDRESS',
            14, '#b99cff'
        );

        this.targetDisplay = this.createText(
            220, -5,
            '',
            18, '#64ffda'
        );

        for (let i = 0; i < 32; i++) {

            const bit = 31 - i;

            const column = i % 16;
            const row = Math.floor(i / 16);

            const x = -410 + column * 51;
            const y = 25 + row * 42;

            this.createText(
                x + 8, y,
                String(bit),
                10, '#8299ad'
            );

            const cell = this.createButton(
                x, y + 12,
                '0',
                () => {

                    if (bit < 2) return;

                    this.target = (
                        this.target ^ (1 << bit)
                    ) >>> 0;

                    this.refresh();
                }
            );

            cell.setFixedSize(42, 27);

            if (bit < 2) {

                cell.disableInteractive();
            }

            this.targetBits.push(cell);
        }

        this.createText(
            -410, 112,
            'Bits 1:0 locked to zero for address alignment',
            12, '#8299ad'
        );
    }


    private createControls(): void {

        this.enableButton = this.createButton(
            -410, 145,
            '',
            () => {

                this.enable = !this.enable;

                this.refresh();
            }
        );

        this.enableButton.setFixedSize(165, 30);


        this.jumpButton = this.createButton(
            -225, 145,
            '',
            () => {

                this.jump = !this.jump;

                this.refresh();
            }
        );

        this.jumpButton.setFixedSize(165, 30);


        this.clockButton = this.createButton(
            -40, 145,
            'PULSE CLOCK',
            () => this.pulseClock()
        );

        this.clockButton.setFixedSize(180, 30);


        const resetButton = this.createButton(
            160, 145,
            'RESET',
            () => this.reset()
        );

        resetButton.setFixedSize(120, 30);


        this.statusDisplay = this.createText(
            -410, 205,
            '',
            15, '#64ffda'
        );
    }


    private pulseClock(): void {

        this.programCounter.clock(
            this.enable,
            this.jump,
            this.target
        );

        this.cycle++;

        this.refresh();

        // Brief visual feedback for the clock pulse.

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


    private reset(): void {

        this.programCounter.reset();

        this.enable = true;
        this.jump = false;
        this.target = 0x10;
        this.cycle = 0;

        this.refresh();
    }


    private toHex(value: number): string {

        return '0x' + (value >>> 0)
            .toString(16)
            .toUpperCase()
            .padStart(8, '0');
    }


    private refresh(): void {

        const current = this.programCounter.read();

        const next = this.programCounter.nextAddress(
            this.enable,
            this.jump,
            this.target
        );

        this.currentDisplay.setText(
            this.toHex(current)
        );

        this.nextDisplay.setText(
            this.toHex(next)
        );

        this.targetDisplay.setText(
            this.toHex(this.target)
        );

        this.cycleDisplay.setText(
            `CLK: ${this.cycle}`
        );


        // Refresh the jump target bits.

        this.targetBits.forEach((cell, i) => {

            const bit = 31 - i;

            const value =
                (this.target >>> bit) & 1;

            cell.setText(String(value));

            cell.setColor(
                bit < 2
                    ? '#52636c'
                    : value
                        ? '#64ffda'
                        : '#8299ad'
            );

            cell.setBackgroundColor(
                value ? '#16443f' : '#172631'
            );
        });


        // Refresh control signals.

        this.enableButton.setText(
            `PC ENABLE: ${this.enable ? 1 : 0}`
        );

        this.enableButton.setColor(
            this.enable ? '#64ffda' : '#ffca76'
        );

        this.jumpButton.setText(
            `JUMP: ${this.jump ? 1 : 0}`
        );

        this.jumpButton.setColor(
            this.jump ? '#64ffda' : '#8299ad'
        );


        // Explain the selected address source.

        if (!this.enable) {

            this.statusDisplay.setText(
                'HOLD: PC retains its current address'
            );

        } else if (this.jump) {

            this.statusDisplay.setText(
                'JUMP: Load target on next clock edge'
            );

        } else {

            this.statusDisplay.setText(
                'SEQUENTIAL: Increment PC by four'
            );
        }

        this.drawDatapath();
    }


    private createFooter(): void {

        this.createText(
            -410, 260,
            '32-bit register | 4-byte alignment',
            12, '#8299ad'
        );

        this.createText(
            240, 260,
            '[ E / ESC ] CLOSE',
            13, '#8299ad'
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
