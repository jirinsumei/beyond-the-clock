
import Phaser from 'phaser';
import Player from '../entities/Player';
import Chip from '../environment/Chip';
import InfoPanel from '../ui/InfoPanel';

export default class BaseScene extends Phaser.Scene {

    protected player!: Player;
    protected chips: Chip[] = [];

    private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
    private infoPanel!: InfoPanel;

    private interactKey!: Phaser.Input.Keyboard.Key;
    private escapeKey!: Phaser.Input.Keyboard.Key;

    private interactionPrompt!: Phaser.GameObjects.Text;

    private transitioning = false;

    private wasd!: {
        W: Phaser.Input.Keyboard.Key;
        A: Phaser.Input.Keyboard.Key;
        S: Phaser.Input.Keyboard.Key;
        D: Phaser.Input.Keyboard.Key;
    };

    constructor(key: string) {
        super(key);
    }

    protected initializePlayer(x: number, y: number) {

        this.player = new Player(this, x, y);
    }

    protected initializeControls() {

        this.cursors =
            this.input.keyboard!.createCursorKeys();

        this.wasd = this.input.keyboard!.addKeys(
            'W,A,S,D'
        ) as typeof this.wasd;

        this.interactKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.E
        );

        this.escapeKey = this.input.keyboard!.addKey(
            Phaser.Input.Keyboard.KeyCodes.ESC
        );
    }

    protected initializeUI() {

        this.infoPanel = new InfoPanel(this);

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

        this.add.text(
            30, 600,
            'WASD / ARROWS: MOVE | E: INTERACT | ESC: CLOSE',
            {
                fontSize: '14px',
                fontFamily: 'monospace',
                color: '#8299ad'
            }
        );
    }

    protected initializeScene(x: number, y: number) {

        this.transitioning = false;

        this.initializePlayer(x, y);
        this.initializeControls();
        this.initializeUI();

        this.cameras.main.fadeIn(800, 0, 0, 0);
    }

    protected transitionTo(sceneKey: string) {

        if (this.transitioning) {
            return;
        }

        this.transitioning = true;

        this.interactionPrompt.setVisible(false);
        this.player.updateAnimation(0, 0);

        this.cameras.main.once(
            'camerafadeoutcomplete',
            () => {
                this.scene.start(sceneKey);
            }
        );

        this.cameras.main.fadeOut(400, 0, 0, 0);
    }

    protected handleInteraction(chip: Chip) {

        if (chip.destination) {

            this.transitionTo(chip.destination);

        } else {

            this.infoPanel.open(
                chip.label,
                chip.description
            );
        }
    }

    protected handleCustomPanel(
        _interactPressed: boolean,
        _escapePressed: boolean
    ): boolean {

        return false;
    }

    update(_time: number, delta: number) {

        if (this.transitioning) {
            return;
        }

        const interactPressed =
            Phaser.Input.Keyboard.JustDown(
                this.interactKey
            );

        const escapePressed =
            Phaser.Input.Keyboard.JustDown(
                this.escapeKey
            );

        if (this.handleCustomPanel(
            interactPressed,
            escapePressed
        )) {

            this.player.updateAnimation(0, 0);

            return;
        }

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

        const dt = Math.min(delta, 50) / 1000;

        const oldX = this.player.x;
        const oldY = this.player.y;

        const nextX = Phaser.Math.Clamp(
            this.player.x + direction.x * speed * dt,
            32, 928
        );

        const blockedX = this.chips.some(chip =>
            chip.collides(
                nextX, this.player.y, 48, 56
            )
        );

        if (!blockedX) {
            this.player.x = nextX;
        }

        const nextY = Phaser.Math.Clamp(
            this.player.y + direction.y * speed * dt,
            32, 608
        );

        const blockedY = this.chips.some(chip =>
            chip.collides(
                this.player.x, nextY, 48, 56
            )
        );

        if (!blockedY) {
            this.player.y = nextY;
        }

        this.player.updateAnimation(
            this.player.x - oldX,
            this.player.y - oldY
        );

        const nearbyChip = this.chips.find(chip =>
            chip.isNearby(
                this.player.x,
                this.player.y
            )
        );

        this.interactionPrompt.setVisible(
            nearbyChip !== undefined
        );

        if (nearbyChip) {

            this.interactionPrompt.setText(
                '[ E ] ACCESS ' + nearbyChip.label
            );

            if (interactPressed) {

                this.interactionPrompt.setVisible(false);
                this.player.updateAnimation(0, 0);

                this.handleInteraction(nearbyChip);
            }
        }
    }
}
