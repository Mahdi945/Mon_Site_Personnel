import { Component } from '@angular/core';

/**
 * Deep dive on the PAR Predictor (XGBoost nowcasting) project.
 * Figures come from the project's README (Hochschule Anhalt, 2026).
 */
@Component({
  selector: 'app-case-study',
  templateUrl: './case-study.component.html',
  styleUrls: ['./case-study.component.css'],
})
export class CaseStudyComponent {
  readonly live = 'https://parpredict.streamlit.app/';
  readonly code = 'https://github.com/Mahdi945/PAR_Prediction_Website';

  readonly steps = [
    { key: 'DATA', icon: 'fa-solid fa-broom' },
    { key: 'FEATURES', icon: 'fa-solid fa-sun' },
    { key: 'MODEL', icon: 'fa-solid fa-diagram-project' },
    { key: 'DEPLOY', icon: 'fa-solid fa-rocket' },
  ];

  /** normalised RMSE in % – lower is better */
  readonly results = [
    { key: 'BASELINE', value: 35, tone: 'bad' },
    { key: 'MODEL', value: 8, tone: 'good' },
  ];

  readonly facts = [
    { value: '−77%', key: 'F_ERROR' },
    { value: '±29', key: 'F_MAE' },
    { value: '1940→', key: 'F_RANGE' },
    { value: '3', key: 'F_MODES' },
  ];
}
