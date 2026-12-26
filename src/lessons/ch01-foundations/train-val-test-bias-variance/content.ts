import { CodeTab, SimulationInfo, StepDef } from '../../../types/course';
import { FitDegree, sameLines } from './math';

export interface SplitSimState {
  degree: FitDegree;
  showVal: boolean;
  showTest: boolean;
  showControls: boolean;
}

export const SPLIT_CODE: Record<CodeTab, string[]> = {
  pseudocode: [
    'train, val, test = split(data, [0.6, 0.2, 0.2])',
    '  # fit weights ONLY on train set',
    '  # tune degree on val set',
    '  # report final score once on test set',
    'model = fit_polynomial(train, degree=d)',
    'train_mse = mean((model(train.x) - train.y)**2)',
    'val_mse   = mean((model(val.x)   - val.y)**2)',
    'if degree == 1:  # too simple -> high bias',
    '    status = "Underfit"',
    'elif degree >= 7: # memorises noise -> variance',
    '    status = "Overfit"',
    'test_mse = mean((model(test.x) - test.y)**2)',
  ],
  tensorflow: [
    'train, val, test = split_dataset(data)  # 60/20/20',
    '  # model.fit() updates weights on train only',
    '  # validation_data checks generalisation',
    '  # test set stays locked until the end',
    'model = build_poly_model(degree=d)',
    'train_mse = tf.reduce_mean((model(x_tr)-y_tr)**2)',
    'val_mse   = tf.reduce_mean((model(x_va)-y_va)**2)',
    'if degree == 1:  # too simple -> high bias',
    '    status = "Underfit"',
    'elif degree >= 7: # memorises noise -> variance',
    '    status = "Overfit"',
    'test_mse = tf.reduce_mean((model(x_te)-y_te)**2)',
  ],
  pytorch: [
    'train, val, test = random_split(data, [8, 3, 3])',
    '  # optimizer updates weights on train only',
    '  # val_loader tunes complexity / early stop',
    '  # test_loader runs once at the very end',
    'model = fit_poly(train, degree=d)',
    'train_mse = ((model(x_tr) - y_tr) ** 2).mean()',
    'val_mse   = ((model(x_va) - y_va) ** 2).mean()',
    'if degree == 1:  # too simple -> high bias',
    '    status = "Underfit"',
    'elif degree >= 7: # memorises noise -> variance',
    '    status = "Overfit"',
    'test_mse = ((model(x_te) - y_te) ** 2).mean()',
  ],
};

export const SPLIT_INFO: SimulationInfo = {
  title: 'Splits, Bias & Variance',
  whatYouSee:
    'A real polynomial curve fitted ONLY to the teal training dots, evaluated against amber validation rings and indigo test diamonds. Changing the degree (1, 3, 5, 7) demonstrates underfitting, balanced fit, and overfitting.',
  whyItMatters:
    'A model that memorises its training set looks great on practice scores yet fails on new data. Separating train, validation, and test sets keeps us honest.',
  everydayExample:
    'Training data is your practice workbook. Validation is a mock quiz that helps you tune your study plan. Test is the unseen real-world problem you only try once at the end.',
};

export const SPLIT_STEPS: StepDef<SplitSimState>[] = [
  {
    id: 'three-splits',
    title: 'Why split data three ways?',
    shortLabel: 'Splits',
    tag: 'Concept',
    text:
      'We divide our 14 examples into three non-overlapping groups: **Train** (8 teal dots) teaches the model, **Validation** (3 amber rings) helps pick complexity, and **Test** (3 indigo diamonds) gives one honest final score.',
    notice:
      'Never tune your model directly on the test set—otherwise it leaks information about unseen data.',
    highlights: sameLines([1, 2, 3, 4]),
    simState: { degree: 3, showVal: true, showTest: true, showControls: false },
  },
  {
    id: 'underfit-bias',
    title: 'Too simple: high bias (underfit)',
    shortLabel: 'Underfit',
    tag: 'Concept',
    text:
      'A straight line (`degree = 1`) cannot bend to follow the S-shaped pattern. Both training error and validation error stay high—this is **high bias** or underfitting.',
    notice:
      'When both Train MSE and Val MSE are high, the model needs more capacity.',
    highlights: sameLines([5, 6, 8, 9]),
    simState: { degree: 1, showVal: true, showTest: false, showControls: false },
  },
  {
    id: 'overfit-variance',
    title: 'Too wiggly: high variance (overfit)',
    shortLabel: 'Overfit',
    tag: 'Concept',
    text:
      'A degree-7 curve bends wildly to chase every single noisy training dot. Train MSE drops close to **0**, yet Validation MSE shoots right back up! That gap is **high variance** or overfitting.',
    notice:
      'Trust the validation error, not the training error—a near-zero training score can hide terrible predictions on new points.',
    highlights: sameLines([5, 6, 7, 10, 11]),
    simState: { degree: 7, showVal: true, showTest: false, showControls: false },
  },
  {
    id: 'try-complexity',
    title: 'Find the sweet spot',
    shortLabel: 'Sweet spot',
    tag: 'Try it',
    text:
      'Click degrees **1, 3, 5, and 7** or press Play to sweep from underfit to overfit. Watch Train MSE fall monotonically while Val MSE forms a U-shape!',
    notice:
      'Degree 3 captures the real underlying wave without memorising the noise.',
    highlights: sameLines([5, 6, 7]),
    simState: { degree: 3, showVal: true, showTest: true, showControls: true },
  },
  {
    id: 'try-test-once',
    title: 'Unlock the final test score',
    shortLabel: 'Test set',
    tag: 'Try it',
    text:
      'Toggle **Val** and **Test** visibility below. Once you select the best degree using the amber validation rings, check how well it holds up on the unseen indigo test diamonds.',
    notice:
      'If Test MSE is close to Val MSE, your model generalises cleanly.',
    highlights: sameLines([4, 7, 12]),
    simState: { degree: 3, showVal: true, showTest: true, showControls: true },
  },
  {
    id: 'check-quiz',
    title: 'Diagnose an overfitting model',
    shortLabel: 'Check',
    tag: 'Check',
    text:
      'Compare Train MSE and Val MSE at degree 1, degree 3, and degree 7, then answer one quick question.',
    notice:
      'The hallmark of overfitting is a huge gap between tiny training error and large validation error.',
    highlights: sameLines([6, 7, 10, 11]),
    simState: { degree: 7, showVal: true, showTest: true, showControls: true },
    quiz: {
      question: 'Your model has Train MSE = 0.004 but Validation MSE = 0.450. What is happening?',
      options: [
        'Overfitting (high variance): it memorised training noise and struggles on new data.',
        'Underfitting (high bias): the model is far too simple.',
        'Ideal generalisation because Train MSE is near zero.',
        'The data needs to be duplicated ten times with the same labels.',
      ],
      correctIndex: 0,
      passFeedback:
        'Exactly right! Near-zero training error paired with high validation error is the classic signature of overfitting.',
      failFeedback:
        'Switch between degree 1 and degree 7 in the simulator and compare Train MSE vs Val MSE.',
    },
  },
];
