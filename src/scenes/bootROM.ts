
import Phaser from 'phaser';
import Player from '../entities/Player';
import CircuitBoard from '../environment/CircuitBoard';
import Chip from '../environment/Chip';
import InfoPanel from '../ui/InfoPanel';

export default class BootROM extends Phaser.Scene {

    private player!: Player;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

    private chips: Chip[] = [];

    private infoPanel!: InfoPanel;

    private interactKey!: Phaser.Input.Keyboard.Key;

    private escapeKey!: Phaser.Input.Keyboard.Key;

    private interactionPrompt!: Phaser.GameObjects.Text;

    private wasd!: {
        W: Phaser.Input.Keyboard.Key;
        A: Phaser.Input.Keyboard.Key;
        S: Phaser.Input.Keyboard.Key;
        D: Phaser.Input.Keyboard.Key;
    };

    constructor() {
        super('BootROM');
    }

    create() {

        // Set the background color
        this.cameras.main.setBackgroundColor('#0b1220');

        // Draw the circuit board
        new CircuitBoard(this);



        this.chips = [

            new Chip(
                this, 70, 100,
                270, 100,
                'BOOT MEMORY', 0x64ffda,
                'Oghenetejiri Nsumei\n\n' +
                'Computer Engineering\n' +
                'University of Massachusetts Lowell\n\n' +
                'GPA: 3.97 / 4.00'
            ),

            new Chip(
                this, 620, 100,
                270, 100,
                'CPU GATEWAY', 0xb49aff,
                'Computer Architecture\n\n' +
                'RISC-V processor design, digital logic, ' +
                'and on-chip communication.\n\n' +
                'Research sector under development.'
            ),

            new Chip(
                this, 70, 490,
                270, 80,
                'ABOUT ME', 0x64ffda,
                'Computer Engineering student interested ' +
                'in FPGA development, RTL design, ' +
                'and CPU/GPU architecture.'
            ),

            new Chip(
                this, 620, 490,
                270, 80,
                'DEBUG PORT', 0xffca76,
                'GitHub: github.com/jirinsumei\n\n' +
                'Resume and contact interface coming soon.'
            )

        ];


        // Display the scene title
        this.add.text(30, 25, 'BOOT ROM', {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#64ffda'
        });

        this.add.text(30, 65, 'SYSTEM INITIALIZED', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#8299ad'
        });

        //instantiate Robot
        this.player = new Player(this, 480, 320);

        // Initialize keyboard controls
        this.cursors =
            this.input.keyboard!.createCursorKeys();

        this.wasd = this.input.keyboard!.addKeys(
            'W,A,S,D'
        ) as typeof this.wasd;

        // Display movement instructions
        this.add.text(30, 600, 'WASD / ARROW KEYS: MOVE', {
            fontSize: '14px',
            fontFamily: 'monospace',
            color: '#8299ad'
        });


        this.infoPanel = new InfoPanel(this);

        this.interactKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.E
        );

        this.escapeKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.ESC
        );

        this.interactionPrompt = this.add.text(
            480, 570,
            'PRESS E TO INTERACT',
            {
                fontSize: '18px',
                fontFamily: 'monospace',
                color: '#64ffda',
                backgroundColor: '#0b1822',
                padding: { x: 10, y: 6 }
            }
        );

        this.interactionPrompt.setOrigin(0.5);
        this.interactionPrompt.setDepth(10);
        this.interactionPrompt.setVisible(false);

    }


    update(_time: number, delta: number) {

        const interactPressed =
            Phaser.Input.Keyboard.JustDown(this.interactKey);

        const escapePressed =
            Phaser.Input.Keyboard.JustDown(this.escapeKey);

        // Stop movement while reading a panel
        if (this.infoPanel.isOpen()) {

            if (interactPressed || escapePressed) {
                this.infoPanel.close();
            }

            this.player.updateAnimation(0, 0);
            return;
        }

        const speed = 200;

        let dx = 0;
        let dy = 0;

        if (this.cursors.left.isDown || this.wasd.A.isDown) {
            dx = -1;
        }

        if (this.cursors.right.isDown || this.wasd.D.isDown) {
            dx = 1;
        }

        if (this.cursors.up.isDown || this.wasd.W.isDown) {
            dy = -1;
        }

        if (this.cursors.down.isDown || this.wasd.S.isDown) {
            dy = 1;
        }

        const direction = new Phaser.Math.Vector2(dx, dy);
        direction.normalize();

        // Limit large movement steps
        const dt = Math.min(delta, 50) / 1000;

        // Calculate proposed horizontal position
        const nextX = Phaser.Math.Clamp(
            this.player.x + direction.x * speed * dt,
            32, 928
        );

        const blockedX = this.chips.some(chip =>
            chip.collides(nextX, this.player.y, 48, 56)
        );

        const oldX = this.player.x;
        const oldY = this.player.y;

        if (!blockedX) {
            this.player.x = nextX;
        }

        // Calculate proposed vertical position
        const nextY = Phaser.Math.Clamp(
            this.player.y + direction.y * speed * dt,
            32, 608
        );

        const blockedY = this.chips.some(chip =>
            chip.collides(this.player.x, nextY, 48, 56)
        );

        if (!blockedY) {
            this.player.y = nextY;
        }

        // Animate only when actually moving
        this.player.updateAnimation(
            this.player.x - oldX,
            this.player.y - oldY
        );

        // Find a nearby chip
        const nearbyChip = this.chips.find(chip =>
            chip.isNearby(this.player.x, this.player.y)
        );

        this.interactionPrompt.setVisible(
            nearbyChip !== undefined
        );

        if (nearbyChip) {

            this.interactionPrompt.setText(
                '[ E ] ACCESS ' + nearbyChip.label
            );

            if (interactPressed) {

                this.infoPanel.open(
                    nearbyChip.label,
                    nearbyChip.description
                );

                this.interactionPrompt.setVisible(false);
                this.player.updateAnimation(0, 0);
            }
        }
    }

}
