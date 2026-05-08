interface ProgressStepperProps {
  currentStep: number;
  steps: string[];
}

export default function ProgressStepper({ currentStep, steps }: ProgressStepperProps) {
  return (
    <div className="flex items-center justify-between mb-12 relative px-2">
      {/* Connector Line Background */}
      <div className="absolute top-[18px] left-0 w-full h-1.5 bg-gray-200/50 rounded-full shadow-inner z-0"></div>
      
      {/* Active Connector Line */}
      <div 
        className="absolute top-[18px] left-0 h-1.5 bg-gradient-to-r from-primary to-secondary rounded-full z-0 transition-all duration-700 ease-out shadow-lg shadow-primary/20"
        style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
      ></div>

      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isActive = stepNumber <= currentStep;
        const isCurrent = stepNumber === currentStep;

        return (
          <div key={step} className="relative z-10 flex flex-col items-center gap-3">
            <div 
              className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-black transition-all duration-500 ${
                isActive 
                  ? 'bg-white text-primary shadow-lg scale-110' 
                  : 'bg-gray-100 text-gray-400 shadow-inner'
              } ${isCurrent ? 'ring-4 ring-primary/20 border-2 border-primary/30' : ''}`}
            >
              {stepNumber}
            </div>
            <span className={`text-[9px] font-black uppercase tracking-[0.15em] transition-colors duration-300 ${
              isActive ? 'text-primary' : 'text-gray-400'
            }`}>
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}
