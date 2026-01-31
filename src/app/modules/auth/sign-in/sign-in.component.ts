import {Component,OnInit,ViewChild,ViewEncapsulation,ElementRef, AfterViewInit, ChangeDetectorRef} from "@angular/core";
import { UntypedFormBuilder,UntypedFormGroup,NgForm,Validators,FormGroup} from "@angular/forms";
import { MatSnackBar } from "@angular/material/snack-bar";
import { fuseAnimations } from "@fuse/animations";
import { ActivatedRoute, Router } from "@angular/router";
import { FuseAlertType } from "@fuse/components/alert";
import { AuthService } from "app/core/auth/auth.service";
import QRCode from 'qrcode';
@Component({
  selector: "auth-sign-in",
  templateUrl: "./sign-in.component.html",
  styleUrls: ["./sign-in.component.scss"],
  encapsulation: ViewEncapsulation.None,
  animations: fuseAnimations,
})
export class AuthSignInComponent implements OnInit {
  @ViewChild("signInNgForm") signInNgForm: NgForm;
  alert: { type: FuseAlertType; message: string } = {
    type: "success",
    message: "",
  };
  signInForm: UntypedFormGroup;

  login2FACodeForm: UntypedFormGroup;
  login2FASetup: UntypedFormGroup;

  passwordModifForm: UntypedFormGroup;
  captchaErrorMessage: string = '';
  

  showAlert: boolean = false;
  loginStatus: string ="login";
  username: string = "";
  title: string;
  secretCode:string="";
  @ViewChild('canvas', { static: true }) canvas!: ElementRef;
  qrCodeImageUrl: any;
  /**
   * Constructor
   */
  constructor(
    private _activatedRoute: ActivatedRoute,
    private _authService: AuthService,
    private _snackBar: MatSnackBar,
    private _formBuilder: UntypedFormBuilder,
    private _router: Router,
    private _changeDetectorRef: ChangeDetectorRef,
  ) {}

  // -----------------------------------------------------------------------------------------------------
  // @ Lifecycle hooks
  // -----------------------------------------------------------------------------------------------------

  /**
   * On init
   */
  ngOnInit(): void {
    this.title = "Connexion";
    // Create the form
    this.signInForm = this._formBuilder.group({
      username: ["", [Validators.required, Validators.email]],
      password: ["", Validators.required],
      // recaptcha: ["", Validators.required],
    });

  }

 

  // -----------------------------------------------------------------------------------------------------
  // @ Public methods
  // -----------------------------------------------------------------------------------------------------

  /**
   * Sign in
   */
  /**
   * Sign in
   */
  signIn(): void {
  
    if (this.signInForm.invalid) return;
   

    // Disable the form
    this.signInForm.disable();

    // Hide the alert
    this.showAlert = false;
    this.username = this.signInForm.value.username;
    // Sign in
    this._authService
      .signIn({
        username: this.signInForm.value.username,
        password: this.signInForm.value.password,
      })
      .subscribe(
        (response) => {
          console.log("response in component", response);
          if (response.challenge) {
            this.continueLogin(response);
          } else {
            this.showHomePage();
          }
        },
        (err) => {
          console.log("err", err); // err.status == 0
          this.signInForm.enable();
          console.log("err.status", err.status);

          switch (err.status) {
            case 0:
            case 400:
              this.displayErrors("Nom d'utilisateur ou mot de passe incorrect");
              break;
            case 500:
              this.displayErrors(
                "Erreur interne du serveur, veuillez contacter le service informatique !"
              );
              break;
            default:
              this.displayErrors(
                "Impossible d'établir la connexion,veuillez verifier vos paramètres reseaux"
              );
              break;
          }
        }
      );
  }

  reload() {
    // Remove token and any other authentication-related data (replace with your actual code)
    localStorage.clear();

    // Redirect to the login page
    window.location.href = "/sign-in"; // Replace with the actual URL of your login page
  }

  generateQRCode(data:string): void {
    QRCode.toDataURL(data, { width: 300 })
      .then(url => {
        this.qrCodeImageUrl = url; 
      })
      .catch(err => {
        console.error(err);
      });
  }

  /**
   * Coninue le processus de connexion
   * @param response
   */
  private continueLogin(response): void {
    console.log("---------continuelogin-------", response);
    if (response.challenge == "MFA_SETUP") {

      this.secretCode=response.secretCode;
      this.generateQRCode(response.otpUrl);

      this.login2FACodeForm = this._formBuilder.group({
        code: ["", [Validators.required, Validators.pattern("^([0-9]{6})$")]],
      });
      this.title = "Configuration 2FA";
      this.loginStatus = "configure-mfa";
      this._changeDetectorRef.detectChanges();
    }
    else if (response.challenge == "SOFTWARE_TOKEN_MFA") {
      // envoyer MFA code
      this.login2FACodeForm = this._formBuilder.group({
        code: ["", [Validators.required, Validators.pattern("^([0-9]{6})$")]],
      });
      this.title = "Double Authentification";
      this.loginStatus = "verify-mfa";
      this._changeDetectorRef.detectChanges();
    } else if (response.challenge == "NEW_PASSWORD_REQUIRED") {
      this.title = "Modification du mot de passe";
      this._changeDetectorRef.detectChanges();
      // Changement de mot de passe obligatoire à la première connexion
      console.log("---------session2-------", response);
      this.passwordModifForm = this._formBuilder.group(
        {
          session     : [response.session, Validators.required],
          password: [
            "",
            [
              Validators.required,
              Validators.pattern(
                /^(?=\D*\d)(?=[^a-z]*[a-z])(?=.*[!@#$%&*;:,?])(?=[^A-Z]*[A-Z]).{8,30}$/
              ),
            ],
          ],
          confirmPassword: ["", [Validators.required]],
        },
        {
          validator: this.mustMatch("password", "confirmPassword"),
        }
      );
      this.loginStatus = "new-password";
    } else if (!response.challenge) {
            const redirectURL =
        this._activatedRoute.snapshot.queryParamMap.get("redirectURL") ||
        "/signed-in-redirect";

      // Navigate to the redirect url
      this._router.navigateByUrl(redirectURL);
    }
    
    else {
      const redirectURL =
        this._activatedRoute.snapshot.queryParamMap.get("redirectURL") ||
        "/signed-in-redirect";

      // Navigate to the redirect url
      this._router.navigateByUrl(redirectURL);
    }
  }

  mustMatch(controlName: string, matchingControlName: string) {
    return (formGroup: FormGroup) => {
      const control = formGroup.controls[controlName];
      const matchingControl = formGroup.controls[matchingControlName];

      if (matchingControl.errors && !matchingControl.errors["mustMatch"]) {
        return;
      }

      // set error on matchingControl if validation fails
      if (control.value !== matchingControl.value) {
        matchingControl.setErrors({ mustMatch: true });
      } else {
        matchingControl.setErrors(null);
      }
    };
  }

  // configureMfa(): void {
  //   // Return if the form is invalid
  //   console.log("inbvalid---- ", this.passwordModifForm);
  //   if (this.passwordModifForm.invalid) return;

  //   // Disable the form
  //   this.passwordModifForm.disable();

  //   // Hide the alert
  //   this.showAlert = false;
  //   const finput = this.passwordModifForm.value;

  //   // Send new Password
  //   this._authService.changePasword(finput).subscribe(
  //     (response) => {
  //       console.log("changePasword-------------------", response);
  //       if (response.challenge) {
  //         this.continueLogin(response);
  //       } else {
  //         this.showHomePage();
  //       }
  //     },
  //     (response) => {
  //       // en cas d'erreurs, il entre ici
  //       console.log("response*-----erreur", response);
  //       // Re-enable the form
  //       this.passwordModifForm.enable();
  //       // Reset the form
  //       this.passwordModifForm.get("confirmPassword").reset();
  //       // Set the alert
  //       this.displayErrors("Mot de passe non accepté. veuillez réessayer.");
  //     }
  //   );
  // }




  changePassword(): void {
    // Return if the form is invalid
    console.log("inbvalid---- ", this.passwordModifForm);
    if (this.passwordModifForm.invalid) return;

    // Disable the form
    this.passwordModifForm.disable();

    // Hide the alert
    this.showAlert = false;
    const input =
    {
      password : this.passwordModifForm.value.password,
      username : this.username
    }
    // Send new Password
    this._authService.changePasword(input).subscribe(
      (response) => {
        console.log("changePasword-------------------", response);
        if (response.challenge) {
          this.continueLogin(response);
        } else {
          this.showHomePage();
        }
      },
      (response) => {
        // en cas d'erreurs, il entre ici
        console.log("response*-----erreur", response);
        // Re-enable the form
        this.passwordModifForm.enable();
        // Reset the form
        this.passwordModifForm.get("confirmPassword").reset();
        // Set the alert
        this.displayErrors("Mot de passe non accepté. veuillez réessayer.");
      }
    );
  }



  //Est appelé lors de la soumission du formulaire de configuration 2FA
  configureMFA(): void {
    console.log("mfacode", this.login2FACodeForm);

    // Return if the form is invalid
    if (this.login2FACodeForm.invalid) return;

    // Disable the form
    this.login2FACodeForm.disable();

    // Hide the alert
    this.showAlert = false;

    console.log(this.login2FACodeForm.value["code"]);
    // verify MFA
    this._authService.configureMFA(this.username,this.login2FACodeForm.value["code"]).pipe().subscribe(
      
    
      (response) => {
        console.log("response in verify mfa", response);
        if (response.challenge) {
          this.continueLogin(response);
        } else {
          this.showHomePage();
        }
      },
      (error) => {
        // en cas d'erreurs, il entre ici
        const errorMessage = error?.error?.message||error.error||"Impossible de vérifier le code OTP, veuillez verifier votre connexion internet";
        console.log("response===>", error);
        // Re-enable the form
        this.login2FACodeForm.enable();

        // Reset the form
        this.login2FACodeForm.get("code").reset();

        // Set the alert
        this.displayErrors(errorMessage);
      }
    );
  }

  //Est appelé pour l'authentification lorsque l'utilisateur a déjà configuré 2FA
  verifierMfa(): void {
    console.log("mfacode", this.login2FACodeForm);
  
    // Exit if the form is invalid
    if (this.login2FACodeForm.invalid) {
      return;
    }
  
    // Disable the form and hide any alert
    this.login2FACodeForm.disable();
    this.showAlert = false;
  
    const code = this.login2FACodeForm.value["code"];
    console.log(code);
  
    // Call the verifyMFA service
    this._authService.verifyMFA(this.username, code).subscribe({
      next: (response) => {
        console.log("response complete auth", response);
        if (response.challenge) {
          this.continueLogin(response);
        } else {
          this.showHomePage();
        }
      },
      error: (error) => {
        // Determine error message from the response
        const errorMessage =
          error?.error?.message ||
          error.error ||
          "Impossible de vérifier le code OTP, veuillez vérifier votre connexion internet";
        console.log("response error===>", error.status);
        
        if(error.status==0 || error.status==401){
          this.displayErrors("Code MFA incorrecte");

          
        }
        else{
          this.displayErrors(errorMessage);
        }


        // Re-enable and reset the form control for the MFA code
        this.login2FACodeForm.enable();
        this.login2FACodeForm.get("code").reset();
  
        // Display error alert to the user
        
      }
    });
  }
  





  /**
   * Affiche les erreurs de connexion
   * @param message
   */
  private displayErrors(message): void {
    // Set the alert
    this.alert = {
      type: "error",
      message: message,
    };

    // Show the alert
    this.showAlert = true;

    // handle session expired
    if(message instanceof String){
        if (message.includes("expir")) {
          this._snackBar.open("Session expirée", null);
          window.location.reload();
        }
    }
  }

  /**
   * Affiche la page d'accueil
   */
  private showHomePage(): void {
    // Set the redirect url.
    // The '/signed-in-redirect' is a dummy url to catch the request and redirect the user
    // to the correct page after a successful sign in. This way, that url can be set via
    // routing file and we don't have to touch here.
    const redirectURL =
      this._activatedRoute.snapshot.queryParamMap.get("redirectURL") ||
      "/signed-in-redirect";

    // Navigate to the redirect url
    this._router.navigateByUrl(redirectURL);
  }
}
