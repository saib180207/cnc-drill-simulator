import * as THREE from 'three';

export class Table{

    constructor(scene){

        const material = new THREE.MeshStandardMaterial({

            color:0x666666,

            metalness:0.7,

            roughness:0.3

        });

        // Mesa

        const table = new THREE.Mesh(

            new THREE.BoxGeometry(

                180,
                12,
                120

            ),

            material

        );

        table.position.set(

            0,
            12,
            0

        );

        scene.add(table);

        // Ranuras

        for(let i=-60;i<=60;i+=20){

            const slot = new THREE.Mesh(

                new THREE.BoxGeometry(

                    170,
                    2,
                    3

                ),

                new THREE.MeshStandardMaterial({

                    color:0x2b2b2b

                })

            );

            slot.position.set(

                0,
                19,
                i

            );

            scene.add(slot);

        }

    }

}