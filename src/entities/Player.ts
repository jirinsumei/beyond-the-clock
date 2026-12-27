import Phaser from 'phaser';

export default class Player extends Phaser.GameObjects.Sprite {

    constructor(scene: Phaser.Scene, x: number, y: number) {

        // Generate the texture if it does not exist
        if (!scene.textures.exists('robot')) {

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
            graphics.fillRect(10, 11, 4, 5);
            graphics.fillRect(18, 11, 4, 5);

            // Body
            graphics.fillStyle(0x819eae);
            graphics.fillRect(9, 21, 14, 7);

            // Glowing core
            graphics.fillStyle(0x64ffda);
            graphics.fillRect(14, 23, 4, 3);

            // Arms
            graphics.fillStyle(0xc3dce4);
            graphics.fillRect(4, 21, 4, 7);
            graphics.fillRect(24, 21, 4, 7);

            // Feet
            graphics.fillRect(9, 29, 6, 3);
            graphics.fillRect(17, 29, 6, 3);

            // Convert drawing into a reusable texture
            graphics.generateTexture('robot', 32, 32);

            graphics.destroy();
        }

        // Initialize the parent Sprite class
        super(scene, x, y, 'robot');

        // Add the player to the scene
        scene.add.existing(this);

        // Enlarge the original pixel art
        this.setScale(2);
    }
}