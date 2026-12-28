
import Phaser from 'phaser';

export default class InfoPanel {

    private container: Phaser.GameObjects.Container;
    private title: Phaser.GameObjects.Text;
    private content: Phaser.GameObjects.Text;

    constructor(scene: Phaser.Scene) {

        const overlay = scene.add.rectangle(
            0, 0, 960, 640,
            0x000000, 0.75
        );

        const background = scene.add.rectangle(
            0, 0, 680, 400,
            0x0b1822
        );

        background.setStrokeStyle(2, 0x64ffda);

        this.title = scene.add.text(
            -300, -160, '',
            {
                fontSize: '24px',
                fontFamily: 'monospace',
                color: '#64ffda'
            }
        );

        this.content = scene.add.text(
            -300, -100, '',
            {
                fontSize: '18px',
                fontFamily: 'monospace',
                color: '#c3dce4',
                wordWrap: { width: 600 },
                lineSpacing: 10
            }
        );

        const instructions = scene.add.text(
            -300, 155,
            '[ E / ESC ] CLOSE',
            {
                fontSize: '14px',
                fontFamily: 'monospace',
                color: '#8299ad'
            }
        );

        this.container = scene.add.container(
            480, 320,
            [
                overlay,
                background,
                this.title,
                this.content,
                instructions
            ]
        );

        this.container.setDepth(100);
        this.container.setVisible(false);
    }

    public open(title: string, content: string) {

        this.title.setText(title);
        this.content.setText(content);

        this.container.setVisible(true);
    }

    public close() {

        this.container.setVisible(false);
    }

    public isOpen(): boolean {

        return this.container.visible;
    }
}
