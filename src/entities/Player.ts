
import Phaser from 'phaser';

export default class Player extends Phaser.GameObjects.Sprite {

    private shadow: Phaser.GameObjects.Ellipse;
    private core: Phaser.GameObjects.Rectangle;

    constructor(scene: Phaser.Scene, x: number, y: number) {

        // Generate the animation textures
        Player.createTextures(scene);

        // Initialize the sprite
        super(scene, x, y, 'robot_idle');

        scene.add.existing(this);

        this.setScale(2);
        this.setDepth(2);

        // Create a shadow underneath the robot
        this.shadow = scene.add.ellipse(
            x, y + 30, 48, 12,
            0x000000, 0.4
        );

        this.shadow.setDepth(1);

        // Create the glowing energy core
        this.core = scene.add.rectangle(
            x, y + 17, 8, 6,
            0x64ffda
        );

        this.core.setDepth(3);

        // Animate the brightness of the core
        scene.tweens.add({
            targets: this.core,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        // Create walking animation
        if (!scene.anims.exists('robot_walk')) {

            scene.anims.create({
                key: 'robot_walk',
                frames: [
                    { key: 'robot_idle' },
                    { key: 'robot_walk_1' },
                    { key: 'robot_idle' },
                    { key: 'robot_walk_2' }
                ],
                frameRate: 8,
                repeat: -1
            });
        }

        // Create idle animation with blinking
        if (!scene.anims.exists('robot_idle_anim')) {

            scene.anims.create({
                key: 'robot_idle_anim',
                frames: [
                    { key: 'robot_idle', duration: 2000 },
                    { key: 'robot_blink', duration: 50 }
                ],
                frameRate: 10,
                repeat: -1
            });
        }

        this.play('robot_idle_anim');
    }

    private static createTextures(scene: Phaser.Scene) {

        if (scene.textures.exists('robot_idle')) {
            return;
        }

        const frames = [
            { key: 'robot_idle', step: 0, blink: false },
            { key: 'robot_walk_1', step: 1, blink: false },
            { key: 'robot_walk_2', step: -1, blink: false },
            { key: 'robot_blink', step: 0, blink: true }
        ];

        for (const frame of frames) {

            const graphics = scene.make.graphics({
                x: 0,
                y: 0
            });

            // Antenna
            graphics.fillStyle(0x64ffda);
            graphics.fillRect(14, 1, 4, 3);

            graphics.fillStyle(0x819eae);
            graphics.fillRect(15, 4, 2, 3);

            // Head
            graphics.fillStyle(0xc3dce4);
            graphics.fillRect(5, 7, 22, 13);

            // Face screen
            graphics.fillStyle(0x163849);
            graphics.fillRect(8, 9, 16, 9);

            // Eyes
            graphics.fillStyle(0x64ffda);

            if (frame.blink) {
                graphics.fillRect(10, 13, 4, 1);
                graphics.fillRect(18, 13, 4, 1);
            } else {
                graphics.fillRect(10, 11, 4, 5);
                graphics.fillRect(18, 11, 4, 5);
            }

            // Body
            graphics.fillStyle(0x819eae);
            graphics.fillRect(9, 21, 14, 7);

            // Core background
            graphics.fillStyle(0x163849);
            graphics.fillRect(14, 23, 4, 3);

            // Arms
            graphics.fillStyle(0xc3dce4);

            graphics.fillRect(
                4, 21 + frame.step * 2, 4, 7
            );

            graphics.fillRect(
                24, 21 - frame.step * 2, 4, 7
            );

            // Feet
            graphics.fillRect(
                9,
                29 - Math.max(0, frame.step * 2),
                6, 3
            );

            graphics.fillRect(
                17,
                29 - Math.max(0, -frame.step * 2),
                6, 3
            );

            graphics.generateTexture(
                frame.key, 32, 32
            );

            graphics.destroy();
        }
    }

    public updateAnimation(dx: number, dy: number) {

        const moving = dx !== 0 || dy !== 0;

        if (moving) {
            this.play('robot_walk', true);
        } else {
            this.play('robot_idle_anim', true);
        }

        // Keep the shadow attached to the player
        this.shadow.setPosition(
            this.x,
            this.y + 30
        );

        // Keep the energy core attached
        this.core.setPosition(
            this.x,
            this.y + 17
        );
    }
}
