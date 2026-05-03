import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthFacade } from '../../auth.facade';
import { SignupDto } from '../../../../core/models/league-entities.model';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    templateUrl: './register.component.html',
})
export class RegisterComponent {
    private facade = inject(AuthFacade);
    vm = this.facade.vm;

    formData: SignupDto & { confirmPassword: string } = {
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        confirmPassword: '',
    };
    showPassword = false;

    get passwordsMatch(): boolean {
        return this.formData.password === this.formData.confirmPassword;
    }

    onSubmit() {
        if (!this.passwordsMatch) return;
        const { confirmPassword, ...dto } = this.formData;
        this.facade.register(dto).subscribe({
            next: () => this.facade.navigateAfterLogin(),
            error: () => { }
        });
    }
}
