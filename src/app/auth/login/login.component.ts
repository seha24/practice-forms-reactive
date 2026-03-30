import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { debounceTime, of } from 'rxjs';

import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

function mustContainQuestionMark(control: AbstractControl) {
  if (control.value.includes('?')) {
    return null;
  }

  return { doesNotContainQuestionMark: true };
}

function doesEmailAleadyExistInDB(control: AbstractControl) {
  if (control.value !== 'seha@example.com') {
    return of(null);
  }

  //invalid value, the of observable will emit an error object
  return of({ doesExistInDB: true });
}

// let initialEmailValue = '';
// const savedForm = window.localStorage.getItem('saved-login-form');

// if (savedForm) {
//   const loadedForm = JSON.parse(savedForm);
//   initialEmailValue = loadedForm.email;
// }

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private destroyRef = inject(DestroyRef);

  form = new FormGroup({
    // email: new FormControl(initialEmailValue, {
    email: new FormControl('', {
      validators: [Validators.email, Validators.required],
      asyncValidators: [doesEmailAleadyExistInDB],
    }),
    password: new FormControl('', {
      validators: [
        Validators.required,
        Validators.minLength(6),
        mustContainQuestionMark,
      ],
    }),
  });

  get emailIsvalid() {
    return (
      this.form.controls.email.touched &&
      this.form.controls.email.dirty &&
      this.form.controls.email.invalid
    );
  }

  get passwordIsvalid() {
    return (
      this.form.controls.password.touched &&
      this.form.controls.password.dirty &&
      this.form.controls.password.invalid
    );
  }

  ngOnInit() {
    const savedForm = window.localStorage.getItem('saved-login-form');

    if (savedForm) {
      const loadedForm = JSON.parse(savedForm);

      this.form.patchValue({
        email: loadedForm.email,
      });
    }

    const subscription = this.form.valueChanges
      .pipe(debounceTime(500))
      .subscribe({
        next: (value) => {
          window.localStorage.setItem(
            'saved-login-form',
            JSON.stringify({ email: value.email }),
          );
        },
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  onSubmit() {
    console.log(this.form);

    const enteredEmail = this.form.value.email;
    const enteredPassword = this.form.value.password;

    console.log('enteredEmail:', enteredEmail);
    console.log('enteredPassword:', enteredPassword);
  }
}
