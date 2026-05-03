import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthFacade } from '../../auth.facade';
import { SigninDto } from '../../../../core/models/league-entities.model';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './login.component.html',
})
export class LoginComponent {
    private facade = inject(AuthFacade);
    vm = this.facade.vm;

    formData: SigninDto = {
        email: '',
        password: '',
    };
    showPassword = false;

    onSubmit() {
        this.facade.login(this.formData).subscribe({
            next: () => this.facade.navigateAfterLogin(),
            error: () => { } // Error handled via vm().error in store
        });
    }
}
