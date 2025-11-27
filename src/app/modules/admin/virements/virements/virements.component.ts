import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

@Component({
    selector       : 'virements',
    templateUrl    : './virements.component.html',
    encapsulation  : ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class VirementsComponent
{
    /**
     * Constructor
     */
    constructor()
    {
    }

    
}