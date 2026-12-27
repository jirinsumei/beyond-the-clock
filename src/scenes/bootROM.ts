
import Phaser from 'phaser';
import Player from '../entities/Player';

export default class BootROM extends Phaser.Scene {

    private player!: Player;
    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;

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
        const graphics = this.add.graphics();

        graphics.lineStyle(1, 0x20394a, 1);

        for (let x = 0; x < 960; x += 40) {
            graphics.lineBetween(x, 0, x, 640);
        }

        for (let y = 0; y < 640; y += 40) {
            graphics.lineBetween(0, y, 960, y);
        }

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
    }

    update(_time: number, delta: number) {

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

        // Prevent faster diagonal movement
        const direction = new Phaser.Math.Vector2(dx, dy);
        direction.normalize();

        // Update player position
        this.player.x += direction.x * speed * delta / 1000;
        this.player.y += direction.y * speed * delta / 1000;

        // Keep the player inside the screen
         this.player.x = Phaser.Math.Clamp(
         this.player.x, 32, 928
);

        this.player.y = Phaser.Math.Clamp(
        this.player.y, 32, 608
);

        this.player.updateAnimation(dx, dy);
    }
}
